import { Router } from "express";
import { trackActivity, getRecommendations, getRecommendedDifficulty, getLearningInsights } from "../lib/agent.js";
import { getCacheStats, clearCache } from "../lib/cache.js";

const router = Router();

/**
 * POST /api/agent/track
 * Track user activity for the AI agent.
 * Body: { userId: string, activity: string, metadata?: object }
 */
router.post("/agent/track", (req, res) => {
    try {
        const { userId, activity, metadata = {} } = req.body;
        trackActivity(userId, activity, metadata);
        res.json({ success: true });
    } catch (error) {
        console.error("Agent track error:", error);
        res.status(500).json({ success: false, error: "Tracking failed." });
    }
});

/**
 * GET /api/agent/recommendations
 * Get AI-driven recommendations for a user.
 * Query: ?userId=xxx
 */
router.get("/agent/recommendations", (req, res) => {
    try {
        const { userId } = req.query;
        const recommendations = getRecommendations(userId || "anonymous");
        res.json({ success: true, ...recommendations });
    } catch (error) {
        console.error("Agent recommendations error:", error);
        res.status(500).json({ success: false, error: "Could not get recommendations." });
    }
});

/**
 * GET /api/agent/difficulty
 * Get recommended quiz difficulty for a user.
 * Query: ?userId=xxx&currentAgeGroup=6-8
 */
router.get("/agent/difficulty", (req, res) => {
    try {
        const { userId, currentAgeGroup = "6-8" } = req.query;
        const recommended = getRecommendedDifficulty(userId, currentAgeGroup);
        res.json({ success: true, recommendedAgeGroup: recommended, currentAgeGroup });
    } catch (error) {
        console.error("Agent difficulty error:", error);
        res.json({ success: true, recommendedAgeGroup: req.query.currentAgeGroup || "6-8" });
    }
});

/**
 * GET /api/agent/insights
 * Get learning insights for a user.
 * Query: ?userId=xxx
 */
router.get("/agent/insights", async (req, res) => {
    try {
        const { userId } = req.query;
        const insights = await getLearningInsights(userId);
        res.json({ success: true, insights });
    } catch (error) {
        console.error("Agent insights error:", error);
        res.status(500).json({ success: false, error: "Could not load insights." });
    }
});

/**
 * GET /api/agent/cache-stats
 * Get cache performance statistics.
 */
router.get("/agent/cache-stats", (req, res) => {
    res.json({ success: true, cache: getCacheStats() });
});

/**
 * POST /api/agent/clear-cache
 * Clear the AI response cache.
 */
router.post("/agent/clear-cache", (req, res) => {
    clearCache();
    res.json({ success: true, message: "Cache cleared." });
});

export default router;
