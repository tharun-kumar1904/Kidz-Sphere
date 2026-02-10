import Groq from "groq-sdk";
import dotenv from "dotenv";
dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Send a chat completion request to Groq LLM.
 * @param {string} systemPrompt - The system-level instruction
 * @param {string} userPrompt - The user-level message
 * @param {object} options - Optional overrides (temperature, max_tokens, etc.)
 * @returns {Promise<string>} The generated text
 */
export async function chatCompletion(systemPrompt, userPrompt, options = {}) {
  const completion = await groq.chat.completions.create({
    model: options.model || "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: options.temperature ?? 0.9,
    max_tokens: options.max_tokens ?? 2048,
    top_p: 1,
    stream: false,
  });

  return completion.choices[0]?.message?.content || "";
}

/**
 * Generate a JSON response from Groq LLM.
 * @param {string} systemPrompt
 * @param {string} userPrompt
 * @param {object} options
 * @returns {Promise<object>} Parsed JSON object
 */
export async function jsonCompletion(systemPrompt, userPrompt, options = {}) {
  const completion = await groq.chat.completions.create({
    model: options.model || "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: options.temperature ?? 0.7,
    max_tokens: options.max_tokens ?? 2048,
    top_p: 1,
    stream: false,
    response_format: { type: "json_object" },
  });

  const text = completion.choices[0]?.message?.content || "{}";
  return JSON.parse(text);
}

export default groq;
