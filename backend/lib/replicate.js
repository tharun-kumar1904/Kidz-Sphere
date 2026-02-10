import Replicate from "replicate";
import dotenv from "dotenv";
dotenv.config();

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

/**
 * Generate an image from a text prompt using SDXL.
 * @param {string} prompt - The text description of the image
 * @returns {Promise<string>} URL of the generated image
 */
export async function generateImageFromText(prompt) {
    const safePrompt = `Child-friendly, colorful, cartoon style illustration of: ${prompt}. Safe for children, bright colors, happy mood, educational, no violence, no scary elements.`;

    const output = await replicate.run(
        "stability-ai/sdxl:7762fd07cf82c948538e41f63f77d685e02b063e37e496e96eefd46c929f9bdc",
        {
            input: {
                prompt: safePrompt,
                negative_prompt: "scary, violent, dark, horror, blood, weapon, nsfw, adult content, realistic human faces",
                width: 512,
                height: 512,
                num_outputs: 1,
                scheduler: "K_EULER",
                num_inference_steps: 25,
                guidance_scale: 7.5,
            },
        }
    );

    // Replicate returns an array of URLs
    return Array.isArray(output) ? output[0] : output;
}

/**
 * Generate an enhanced image from a child's drawing (img2img style).
 * @param {string} drawingDataUrl - Base64 data URL of the drawing
 * @param {string} description - Optional text description to guide the generation
 * @returns {Promise<string>} URL of the generated image
 */
export async function generateImageFromDrawing(drawingDataUrl, description = "") {
    const prompt = description
        ? `Child-friendly, colorful, detailed illustration based on a child's drawing of: ${description}. Bright, happy, cartoon style, educational.`
        : "Child-friendly, colorful, detailed illustration inspired by this child's drawing. Bright, happy, cartoon style, whimsical, educational.";

    const output = await replicate.run(
        "stability-ai/sdxl:7762fd07cf82c948538e41f63f77d685e02b063e37e496e96eefd46c929f9bdc",
        {
            input: {
                prompt: prompt,
                image: drawingDataUrl,
                prompt_strength: 0.65,
                negative_prompt: "scary, violent, dark, horror, blood, weapon, nsfw, adult content",
                width: 512,
                height: 512,
                num_outputs: 1,
                num_inference_steps: 25,
                guidance_scale: 7.5,
            },
        }
    );

    return Array.isArray(output) ? output[0] : output;
}

export default replicate;
