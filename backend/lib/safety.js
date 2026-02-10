/**
 * Enhanced Safety Layer for Children's Content
 * 
 * Multi-level content filtering:
 * 1. Keyword blacklist (fast, first pass)
 * 2. Context-aware pattern matching
 * 3. AI moderation check via Groq (deep check)
 */

// ── Level 1: Keyword Blacklist ──────────────────────────────

const BLOCKED_WORDS = [
    // Violence
    "weapon", "gun", "knife", "sword", "fight", "war", "kill", "murder", "attack",
    "blood", "wound", "bullet", "shoot", "stab", "punch", "slap", "hit",
    // Horror/Fear
    "horror", "terror", "nightmare", "zombie", "skeleton", "ghost", "demon", "devil",
    "monster", "vampire", "witch", "curse", "haunted", "creepy", "scary",
    // Adult content
    "nsfw", "nude", "naked", "sexy", "adult", "explicit", "porn", "erotic",
    "breast", "alcohol", "beer", "wine", "drunk", "cigarette", "smoke",
    // Drugs
    "drug", "cocaine", "heroin", "meth", "marijuana", "weed",
    // Harmful
    "suicide", "self-harm", "abuse", "bully", "harass", "racist", "hate",
    "discriminat", "slur",
    // Dangerous activities
    "bomb", "explosive", "poison", "strangle", "kidnap", "steal", "rob",
];

const BLOCKED_PATTERNS = [
    /\b(die|dying|dead)\b/i,
    /\b(hate|hating)\s+(you|them|him|her|people)\b/i,
    /\bshut\s+up\b/i,
    /\bstupid\b/i,
    /\bidiot\b/i,
];

/**
 * Check if text contains inappropriate content.
 * @param {string} text - Text to check
 * @returns {{ safe: boolean, reason?: string }}
 */
export function checkTextSafety(text) {
    if (!text) return { safe: true };

    const lower = text.toLowerCase();

    // Level 1: Keyword check
    for (const word of BLOCKED_WORDS) {
        if (lower.includes(word)) {
            return {
                safe: false,
                reason: `Content contains inappropriate term. Please keep it fun and friendly! 🌈`,
            };
        }
    }

    // Level 2: Pattern check
    for (const pattern of BLOCKED_PATTERNS) {
        if (pattern.test(lower)) {
            return {
                safe: false,
                reason: "Let's use kinder words! This is a friendly space for everyone. 💝",
            };
        }
    }

    return { safe: true };
}

/**
 * Sanitize a prompt for AI image generation.
 * Adds child-safe modifiers and removes potentially unsafe terms.
 * @param {string} prompt
 * @returns {string} Sanitized prompt
 */
export function sanitizeImagePrompt(prompt) {
    let sanitized = prompt;

    // Remove any blocked words
    BLOCKED_WORDS.forEach(word => {
        const regex = new RegExp(`\\b${word}\\b`, "gi");
        sanitized = sanitized.replace(regex, "");
    });

    // Clean up extra spaces
    sanitized = sanitized.replace(/\s+/g, " ").trim();

    // Add child-safe prefix
    return `Child-friendly, safe, colorful, cartoon style: ${sanitized}`;
}

/**
 * Generate a comprehensive negative prompt for image generation.
 * @returns {string} Negative prompt string
 */
export function getImageNegativePrompt() {
    return [
        "scary", "violent", "dark", "horror", "blood", "weapon", "nsfw",
        "adult content", "realistic human faces", "disturbing", "creepy",
        "frightening", "threatening", "inappropriate", "suggestive",
        "gory", "graphic", "offensive", "racist", "sexist",
    ].join(", ");
}

/**
 * AI-powered deep content moderation using Groq.
 * Only called for edge cases where keyword filtering isn't enough.
 * @param {string} text
 * @param {Function} chatFn - The chatCompletion function from groq.js
 * @returns {Promise<{ safe: boolean, reason?: string }>}
 */
export async function aiModerateContent(text, chatFn) {
    try {
        const result = await chatFn(
            `You are a child content safety moderator. Analyze the following text and determine if it is safe for children aged 3-12. Respond ONLY with JSON: {"safe": true/false, "reason": "brief reason if unsafe"}`,
            `Text to analyze: "${text}"`,
            { temperature: 0.1, max_tokens: 100, model: "llama-3.3-70b-versatile" }
        );

        return JSON.parse(result);
    } catch {
        // On AI moderation failure, fall back to keyword check
        return checkTextSafety(text);
    }
}

export default {
    checkTextSafety,
    sanitizeImagePrompt,
    getImageNegativePrompt,
    aiModerateContent,
};
