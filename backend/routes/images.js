import { Router } from "express";
import { generateImageFromText, generateImageFromDrawing } from "../lib/replicate.js";
import { saveProgress } from "../lib/supabase.js";
import { checkTextSafety, sanitizeImagePrompt } from "../lib/safety.js";
import { trackActivity } from "../lib/agent.js";

const router = Router();

/**
 * POST /api/generate-image-text
 * Generate a child-safe AI image from text.
 * Body: { prompt: string, userId?: string }
 */
router.post("/generate-image-text", async (req, res) => {
    try {
        const { prompt, userId = "" } = req.body;

        if (!prompt || !prompt.trim()) {
            return res.status(400).json({
                success: false,
                error: "Please provide a text prompt.",
            });
        }

        // Content safety check (enhanced multi-layer)
        const safety = checkTextSafety(prompt);
        if (!safety.safe) {
            return res.status(400).json({
                success: false,
                error: safety.reason,
            });
        }

        // Sanitize prompt for child-safe image generation
        const safePrompt = sanitizeImagePrompt(prompt.trim());
        const imageUrl = await generateImageFromText(safePrompt);

        // Save to history
        if (userId) {
            try {
                await saveProgress("image_history", {
                    user_id: userId,
                    prompt: prompt.trim(),
                    image_url: imageUrl,
                    type: "text",
                    created_at: new Date().toISOString(),
                });
            } catch (e) {
                console.warn("Could not save image history:", e.message);
            }
        }

        // Track activity
        trackActivity(userId, "image", { prompt: prompt.trim() });

        res.json({ success: true, imageUrl, prompt: prompt.trim() });
    } catch (error) {
        console.error("Text-to-image error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to generate image. Please try again.",
        });
    }
});

/**
 * POST /api/generate-image-drawing
 * Generate an enhanced AI image from a child's drawing.
 * Body: { drawing: string (base64 data URL), description?: string, userId?: string }
 */
router.post("/generate-image-drawing", async (req, res) => {
    try {
        const { drawing, description = "", userId = "" } = req.body;

        if (!drawing) {
            return res.status(400).json({
                success: false,
                error: "Please provide a drawing.",
            });
        }

        if (description) {
            const safety = checkTextSafety(description);
            if (!safety.safe) {
                return res.status(400).json({
                    success: false,
                    error: safety.reason,
                });
            }
        }

        const imageUrl = await generateImageFromDrawing(drawing, description);

        // Save to history
        if (userId) {
            try {
                await saveProgress("drawing_history", {
                    user_id: userId,
                    drawing_data_url: drawing.substring(0, 200), // Store truncated reference
                    ai_image_url: imageUrl,
                    description: description,
                    created_at: new Date().toISOString(),
                });
            } catch (e) {
                console.warn("Could not save drawing history:", e.message);
            }
        }

        res.json({ success: true, imageUrl, description });
    } catch (error) {
        console.error("Drawing-to-image error:", error);
        res.status(500).json({
            success: false,
            error: "Failed to generate image from drawing. Please try again.",
        });
    }
});

export default router;
