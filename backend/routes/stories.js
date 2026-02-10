import { Router } from "express";
import { chatCompletion } from "../lib/groq.js";
import { saveProgress, getSeenItems } from "../lib/supabase.js";
import { checkTextSafety } from "../lib/safety.js";
import { trackActivity } from "../lib/agent.js";
import { getCachedStory, cacheStory } from "../lib/cache.js";

const router = Router();

/**
 * POST /api/generate-story
 * Generate a unique children's story using AI.
 * Body: { age?: number, theme?: string, userId?: string }
 */
router.post("/generate-story", async (req, res) => {
    try {
        const { age = 7, theme = "", userId = "" } = req.body;

        // Safety check on user-provided theme
        if (theme) {
            const safety = checkTextSafety(theme);
            if (!safety.safe) {
                return res.status(400).json({ success: false, error: safety.reason });
            }
        }

        // Check cache first
        const cached = getCachedStory(theme || "random");
        if (cached && !userId) {
            return res.json({ success: true, story: cached, cached: true });
        }

        // Get previously seen stories to avoid repeats
        let seenTitles = [];
        if (userId) {
            try {
                seenTitles = await getSeenItems("story_history", userId, "story_title");
            } catch (e) {
                console.warn("Could not fetch seen stories:", e.message);
            }
        }

        const avoidClause = seenTitles.length > 0
            ? `IMPORTANT: Do NOT use any of these titles or similar plots: ${seenTitles.join(", ")}.`
            : "";

        const systemPrompt = `You are a world-class children's story writer. You create magical, unique, age-appropriate stories for children.
Rules:
- Stories must be appropriate for age ${age} children.
- Use simple, engaging language with vivid imagery.
- Each story must have a positive moral lesson.
- Stories should be 200-350 words long.
- Include a creative, unique title.
- Never include violence, scary content, or inappropriate themes.
- Make every story completely unique and different from previous ones.
${avoidClause}

Respond in this exact JSON format:
{
  "title": "The Story Title",
  "content": "The full story text with paragraphs separated by \\n\\n",
  "moral": "The moral of the story in one sentence"
}`;

        const userPrompt = theme
            ? `Write a unique children's story about: ${theme}`
            : `Write a completely unique and creative children's story. Pick an unusual and imaginative theme.`;

        const result = await chatCompletion(systemPrompt, userPrompt, {
            temperature: 1.0,
            max_tokens: 1500,
        });

        // Try to parse as JSON, fallback to raw text
        let story;
        try {
            story = JSON.parse(result);
        } catch {
            story = {
                title: "A Magical Tale",
                content: result,
                moral: "Every adventure teaches us something new.",
            };
        }

        // Save to history if userId provided
        if (userId && story.title) {
            try {
                await saveProgress("story_history", {
                    user_id: userId,
                    story_title: story.title,
                    story_hash: story.title.toLowerCase().replace(/\s+/g, "_"),
                    created_at: new Date().toISOString(),
                });
            } catch (e) {
                console.warn("Could not save story history:", e.message);
            }
        }

        // Cache the story
        cacheStory(theme || "random", story);

        // Track activity for agent
        trackActivity(userId, "story", { theme, title: story.title });

        res.json({ success: true, story });
    } catch (error) {
        console.error("Story generation error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to generate story. Please try again.",
        });
    }
});

/**
 * POST /api/generate-bedtime-story
 * Generate a bedtime story from character + place + object.
 * Body: { character: string, place: string, object: string, userId?: string }
 */
router.post("/generate-bedtime-story", async (req, res) => {
    try {
        const { character, place, object, userId = "" } = req.body;

        if (!character || !place || !object) {
            return res.status(400).json({
                success: false,
                error: "Please provide character, place, and object.",
            });
        }

        const systemPrompt = `You are a gentle bedtime story writer for children. Create soothing, calming stories that help children fall asleep peacefully.
Rules:
- The story must feature the given character, place, and magical object.
- Use soothing, calming language perfect for bedtime.
- The story should be 250-400 words.
- End with a gentle, sleepy conclusion.
- Include soft imagery (starlight, moonbeams, gentle breezes, etc.).
- Never include anything scary or stimulating.
- Make the story unique every time, even with the same inputs.

Respond in this exact JSON format:
{
  "title": "Story Title",
  "content": "Full story text with paragraphs separated by \\n\\n"
}`;

        const userPrompt = `Write a bedtime story featuring:
- Character: ${character}
- Place: ${place}
- Magical Object: ${object}`;

        const result = await chatCompletion(systemPrompt, userPrompt, {
            temperature: 1.0,
            max_tokens: 1500,
        });

        let story;
        try {
            story = JSON.parse(result);
        } catch {
            story = {
                title: `The ${character}'s Adventure`,
                content: result,
            };
        }

        // Save to history
        if (userId) {
            try {
                await saveProgress("story_history", {
                    user_id: userId,
                    story_title: story.title,
                    story_hash: `bedtime_${character}_${place}_${object}`.toLowerCase().replace(/\s+/g, "_"),
                    created_at: new Date().toISOString(),
                });
            } catch (e) {
                console.warn("Could not save bedtime story history:", e.message);
            }
        }

        res.json({ success: true, story });
    } catch (error) {
        console.error("Bedtime story error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to generate bedtime story. Please try again.",
        });
    }
});

export default router;
