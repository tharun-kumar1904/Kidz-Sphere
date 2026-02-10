import { Router } from "express";
import { chatCompletion } from "../lib/groq.js";
import { saveProgress, getSeenItems } from "../lib/supabase.js";

const router = Router();

/**
 * POST /api/generate-alphabet
 * Generate AI content for a specific letter.
 * Body: { letter: string, userId?: string }
 */
router.post("/generate-alphabet", async (req, res) => {
    try {
        const { letter, userId = "" } = req.body;

        if (!letter || letter.length !== 1) {
            return res.status(400).json({
                success: false,
                error: "Please provide a single letter.",
            });
        }

        const upperLetter = letter.toUpperCase();

        const systemPrompt = `You are a fun, enthusiastic early-learning teacher for young children (ages 3-7).
Generate educational content for the letter "${upperLetter}".

Rules:
- Pick a creative, interesting word that starts with "${upperLetter}".
- The word should be something a child can visualize.
- The explanation should be 1-2 simple sentences a young child can understand.
- The activity should be fun and doable by a young child.
- The fun fact should be surprising and delightful.
- Be enthusiastic and encouraging!

Respond in this exact JSON format:
{
  "letter": "${upperLetter}",
  "word": "The word starting with ${upperLetter}",
  "explanation": "A simple, fun explanation of the word",
  "activity": "A fun activity related to this letter/word",
  "funFact": "An interesting fun fact",
  "pronunciation": "Simple phonetic guide like: ${upperLetter} says 'aaa' as in Apple"
}`;

        const result = await chatCompletion(systemPrompt, `Generate fresh, creative content for the letter ${upperLetter}. Be unique and imaginative!`, {
            temperature: 1.0,
            max_tokens: 500,
        });

        let content;
        try {
            content = JSON.parse(result);
        } catch {
            content = {
                letter: upperLetter,
                word: `${upperLetter} word`,
                explanation: result,
                activity: `Can you draw something that starts with ${upperLetter}?`,
                funFact: `${upperLetter} is a wonderful letter!`,
                pronunciation: `${upperLetter} makes different sounds in different words!`,
            };
        }

        // Save progress
        if (userId) {
            try {
                await saveProgress("alphabet_progress", {
                    user_id: userId,
                    letter: upperLetter,
                    seen_at: new Date().toISOString(),
                });
            } catch (e) {
                console.warn("Could not save alphabet progress:", e.message);
            }
        }

        res.json({ success: true, content });
    } catch (error) {
        console.error("Alphabet generation error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to generate alphabet content.",
        });
    }
});

/**
 * POST /api/generate-adventure
 * Generate the next scene in an AI-powered adventure.
 * Body: { context: string, choice?: string, history?: string[], userId?: string }
 */
router.post("/generate-adventure", async (req, res) => {
    try {
        const { context = "", choice = "", history = [], userId = "" } = req.body;

        const historyContext = history.length > 0
            ? `\nPrevious scenes in this adventure:\n${history.join("\n")}`
            : "";

        const systemPrompt = `You are an interactive storyteller creating a choose-your-own-adventure for children age 5-10.
Rules:
- Create exciting but child-safe adventure scenes.
- Each scene should be 2-4 sentences long, vivid and descriptive.
- Always provide exactly 2 choices for the child to pick from.
- Never include violence, scary content, or anything inappropriate.
- Build on the previous choices the child made (provided in context).
- Create a sense of wonder and magic.
- If the adventure has gone on for 5+ scenes, start wrapping it up with a satisfying conclusion.
${historyContext}

Respond in this exact JSON format:
{
  "title": "Scene Title",
  "content": "The scene description text",
  "choices": [
    { "text": "First choice text", "id": "choice_1" },
    { "text": "Second choice text", "id": "choice_2" }
  ],
  "isEnding": false
}

If this is the final scene, set "isEnding" to true and provide no choices.`;

        const userPrompt = choice
            ? `The adventurer chose: "${choice}". Continue the adventure from: ${context}`
            : "Start a brand new magical adventure for a child. Make it exciting and unique!";

        const result = await chatCompletion(systemPrompt, userPrompt, {
            temperature: 1.0,
            max_tokens: 800,
        });

        let scene;
        try {
            scene = JSON.parse(result);
        } catch {
            scene = {
                title: "The Adventure Continues",
                content: result,
                choices: [
                    { text: "Continue exploring", id: "continue" },
                    { text: "Go back to the start", id: "restart" },
                ],
                isEnding: false,
            };
        }

        res.json({ success: true, scene });
    } catch (error) {
        console.error("Adventure generation error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to generate adventure scene.",
        });
    }
});

/**
 * POST /api/generate-daily-activities
 * Generate fun daily activity suggestions.
 * Body: { count?: number, age?: number }
 */
router.post("/generate-daily-activities", async (req, res) => {
    try {
        const { count = 5, age = 7 } = req.body;

        const systemPrompt = `You are a creative children's activity planner. Generate fun, educational daily activities for children age ${age}.
Rules:
- Activities should be safe and doable at home.
- Mix creative, physical, educational, and social activities.
- Each activity should be described in one clear, exciting sentence.
- Use encouraging, fun language with occasional emoji.
- Activities should not require expensive materials.

Respond in this exact JSON format:
{
  "activities": [
    {
      "title": "Short Activity Title",
      "description": "One sentence describing the activity",
      "category": "creative" | "physical" | "educational" | "social"
    }
  ]
}`;

        const result = await chatCompletion(systemPrompt, `Generate ${count} unique, fun daily activities.`, {
            temperature: 1.0,
            max_tokens: 1000,
        });

        let data;
        try {
            data = JSON.parse(result);
        } catch {
            data = {
                activities: [
                    { title: "Creative Drawing", description: "Draw your favorite animal using only 3 colors! 🎨", category: "creative" },
                    { title: "Nature Explorer", description: "Find 5 different types of leaves in your garden! 🍃", category: "educational" },
                    { title: "Dance Party", description: "Play your favorite song and create a dance routine! 💃", category: "physical" },
                    { title: "Story Writer", description: "Write a short story about a magical pet! ✍️", category: "creative" },
                    { title: "Helping Hand", description: "Help prepare a snack for your family! 🍪", category: "social" },
                ],
            };
        }

        res.json({ success: true, ...data });
    } catch (error) {
        console.error("Daily activities error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to generate daily activities.",
        });
    }
});

/**
 * POST /api/generate-drawing-prompt
 * Generate a creative drawing prompt for children.
 * Body: { userId?: string }
 */
router.post("/generate-drawing-prompt", async (req, res) => {
    try {
        const systemPrompt = `You are a creative art teacher for kids. Generate a fun, imaginative drawing prompt.
Rules:
- The prompt should spark creativity and imagination.
- It should be achievable for a child aged 4-10.
- Be specific enough to guide but open enough for creativity.
- Make it fun and whimsical!

Respond in this exact JSON format:
{
  "prompt": "The drawing prompt in one exciting sentence",
  "tips": ["Tip 1 for drawing this", "Tip 2"]
}`;

        const result = await chatCompletion(systemPrompt, "Generate a unique, imaginative drawing prompt for a child.", {
            temperature: 1.1,
            max_tokens: 300,
        });

        let data;
        try {
            data = JSON.parse(result);
        } catch {
            data = {
                prompt: "Draw a friendly dragon having a tea party with woodland animals! 🐉🍵",
                tips: ["Start with the dragon's round body", "Add small teacups for the animals"],
            };
        }

        res.json({ success: true, ...data });
    } catch (error) {
        console.error("Drawing prompt error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to generate drawing prompt.",
        });
    }
});

export default router;
