import { Router } from "express";
import { saveProgress, getSeenItems, getProfile, supabase } from "../lib/supabase.js";

const router = Router();

/**
 * POST /api/save-user-progress
 * Save any type of user activity to Supabase.
 * Body: { userId: string, table: string, data: object }
 */
router.post("/save-user-progress", async (req, res) => {
    try {
        const { userId, table, data } = req.body;

        if (!userId || !table || !data) {
            return res.status(400).json({
                success: false,
                error: "Please provide userId, table, and data.",
            });
        }

        // Whitelist of allowed tables to prevent injection
        const allowedTables = [
            "story_history", "image_history", "quiz_history",
            "drawing_history", "alphabet_progress", "user_preferences",
        ];

        if (!allowedTables.includes(table)) {
            return res.status(400).json({
                success: false,
                error: "Invalid table name.",
            });
        }

        const result = await saveProgress(table, {
            user_id: userId,
            ...data,
            created_at: new Date().toISOString(),
        });

        res.json({ success: true, result });
    } catch (error) {
        console.error("Save progress error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to save progress.",
        });
    }
});

/**
 * GET /api/get-unseen-content
 * Get content the user hasn't seen yet for personalization.
 * Query: ?userId=xxx&type=stories|alphabet|quizzes
 */
router.get("/get-unseen-content", async (req, res) => {
    try {
        const { userId, type } = req.query;

        if (!userId) {
            return res.json({ success: true, seen: [], message: "No user ID provided." });
        }

        let seen = [];

        switch (type) {
            case "stories":
                seen = await getSeenItems("story_history", userId, "story_title");
                break;
            case "alphabet":
                seen = await getSeenItems("alphabet_progress", userId, "letter");
                break;
            case "quizzes":
                seen = await getSeenItems("quiz_history", userId, "age_group");
                break;
            default:
                return res.json({ success: true, seen: [], message: "Unknown content type." });
        }

        // For alphabet, return unseen letters
        if (type === "alphabet") {
            const allLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
            const unseen = allLetters.filter((l) => !seen.includes(l));
            return res.json({
                success: true,
                seen,
                unseen,
                progress: `${seen.length}/26 letters explored`,
            });
        }

        res.json({ success: true, seen });
    } catch (error) {
        console.error("Get unseen content error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to fetch content history.",
        });
    }
});

/**
 * GET /api/user-profile
 * Get user profile and preferences.
 * Query: ?userId=xxx
 */
router.get("/user-profile", async (req, res) => {
    try {
        const { userId } = req.query;

        if (!userId) {
            return res.json({ success: true, profile: null });
        }

        const profile = await getProfile(userId);
        res.json({ success: true, profile });
    } catch (error) {
        console.error("Get profile error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to fetch profile.",
        });
    }
});

export default router;
