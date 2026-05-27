import { Router } from "express";
import { chatCompletion } from "../lib/groq.js";
import { saveProgress } from "../lib/supabase.js";
import { trackActivity, getRecommendedDifficulty } from "../lib/agent.js";
import { getCachedQuiz, cacheQuiz } from "../lib/cache.js";

const router = Router();

/**
 * POST /api/generate-quiz
 * Generate age-appropriate math quiz questions using AI.
 * Body: { ageGroup: "3-5" | "6-8" | "9-12", count?: number, userId?: string }
 */
router.post("/generate-quiz", async (req, res) => {
    try {
        const { ageGroup: rawAgeGroup = "6-8", count = 5, userId = "" } = req.body;

        // Agent-recommended difficulty adaptation
        const ageGroup = userId
            ? getRecommendedDifficulty(userId, rawAgeGroup)
            : rawAgeGroup;

        // Check cache first
        const cached = getCachedQuiz(ageGroup);
        if (cached && !userId) {
            return res.json({ success: true, quiz: cached, cached: true });
        }

        const difficultyMap = {
            "3-5": "Basic counting and number recognition (1-10). Example: 'How many apples: 🍎🍎🍎?', 'What number comes after 3?', 'Count the stars: ⭐⭐⭐⭐⭐'",
            "6-8": "Simple addition and subtraction with numbers 1-50. Example: '12 + 7 = ?', '25 - 8 = ?', 'What is 15 + 13?'",
            "9-12": "Multiplication, division, and mixed operations with numbers up to 100. Example: '8 × 7 = ?', '72 ÷ 9 = ?', 'What is 24 × 3?'",
        };

        const difficulty = difficultyMap[ageGroup] || difficultyMap["6-8"];

        const systemPrompt = `You are a fun, encouraging math teacher for children. Generate math quiz questions.
Rules:
- Difficulty level: ${difficulty}
- Generate exactly ${count} questions.
- Each question must have exactly one correct numerical answer.
- Include encouraging messages for correct answers.
- Give a detailed explanation of how to get the correct answer. The explanation should be kid-friendly.
- Make questions fun with occasional emoji or playful language.
- EVERY question must be different; no repeats.

Respond in this exact JSON format:
{
  "questions": [
    {
      "question": "The question text",
      "answer": "The correct numerical answer as a string",
      "hint": "A helpful hint",
      "encouragement": "A fun encouragement message for getting it right",
      "explanation": "A kid-friendly step-by-step reasoning on how to solve it."
    }
  ],
  "ageGroup": "${ageGroup}",
  "topic": "Brief description of the math topic"
}`;

        const userPrompt = `Generate ${count} unique, fun math quiz questions for age group ${ageGroup}.`;


        const result = await chatCompletion(systemPrompt, userPrompt, {
            temperature: 0.9,
            max_tokens: 2000,
        });

        let quiz;
        try {
            quiz = JSON.parse(result);
        } catch {
            // Fallback: generate simple questions programmatically
            quiz = generateFallbackQuiz(ageGroup, count);
        }

        // Save to history
        if (userId && quiz.questions) {
            try {
                await saveProgress("quiz_history", {
                    user_id: userId,
                    age_group: ageGroup,
                    score: 0,
                    total: quiz.questions.length,
                    questions: quiz.questions,
                    created_at: new Date().toISOString(),
                });
            } catch (e) {
                console.warn("Could not save quiz history:", e.message);
            }
        }

        // Cache the quiz
        cacheQuiz(ageGroup, quiz);

        // Track activity
        trackActivity(userId, "quiz", { ageGroup, questionCount: quiz.questions?.length });

        res.json({ success: true, quiz });
    } catch (error) {
        console.error("Quiz generation error:", error);
        // Return fallback quiz instead of error
        const { ageGroup = "6-8", count = 5 } = req.body;
        res.json({
            success: true,
            quiz: generateFallbackQuiz(ageGroup, count),
            fallback: true,
        });
    }
});

/**
 * POST /api/save-quiz-score
 * Save a completed quiz score.
 * Body: { userId: string, ageGroup: string, score: number, total: number }
 */
router.post("/save-quiz-score", async (req, res) => {
    try {
        const { userId, ageGroup, score, total } = req.body;

        if (userId) {
            await saveProgress("quiz_history", {
                user_id: userId,
                age_group: ageGroup,
                score,
                total,
                created_at: new Date().toISOString(),
            });
        }

        // Track score with agent for difficulty adaptation
        trackActivity(userId, "quiz", { score, total, ageGroup });

        res.json({ success: true });
    } catch (error) {
        console.error("Save quiz score error:", error);
        res.status(500).json({ success: false, error: "Failed to save score." });
    }
});

/**
 * Generate a fallback quiz when AI is unavailable.
 */
function generateFallbackQuiz(ageGroup, count) {
    const questions = [];

    for (let i = 0; i < count; i++) {
        let question, answer;

        switch (ageGroup) {
            case "3-5": {
                const n = Math.floor(Math.random() * 10) + 1;
                question = `How many is this: ${"⭐".repeat(n)}?`;
                answer = String(n);
                break;
            }
            case "9-12": {
                const a = Math.floor(Math.random() * 12) + 2;
                const b = Math.floor(Math.random() * 12) + 2;
                if (Math.random() > 0.5) {
                    question = `${a} × ${b} = ?`;
                    answer = String(a * b);
                } else {
                    const product = a * b;
                    question = `${product} ÷ ${a} = ?`;
                    answer = String(b);
                }
                break;
            }
            default: {
                const a = Math.floor(Math.random() * 30) + 5;
                const b = Math.floor(Math.random() * 20) + 1;
                if (Math.random() > 0.5) {
                    question = `${a} + ${b} = ?`;
                    answer = String(a + b);
                } else {
                    question = `${a} - ${b} = ?`;
                    answer = String(a - b);
                }
            }
        }

        questions.push({
            question,
            answer,
            hint: "Take your time and think carefully!",
            encouragement: ["Great job! 🎉", "You're a math star! ⭐", "Amazing work! 🏆", "Brilliant! 🧠", "Wonderful! 🌟"][i % 5],
            explanation: "Let's count it out: " + question.replace(" = ?", " is " + answer) + "!",
        });
    }

    return { questions, ageGroup, topic: "Math Challenge" };
}

export default router;
