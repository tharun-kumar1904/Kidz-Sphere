import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || "";

let supabase = null;

if (supabaseUrl && supabaseKey && !supabaseUrl.includes("your-project")) {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log("✅ Supabase client initialized");
} else {
    console.warn("⚠️  Supabase credentials not configured. Database features disabled.");
}

/**
 * Save user progress to Supabase.
 * @param {string} table - Table name
 * @param {object} data - Row data to insert
 * @returns {Promise<object|null>} Inserted row or null if Supabase is not configured
 */
export async function saveProgress(table, data) {
    if (!supabase) return null;

    const { data: result, error } = await supabase
        .from(table)
        .insert(data)
        .select()
        .single();

    if (error) throw error;
    return result;
}

/**
 * Get unseen content for a user from Supabase.
 * @param {string} table - Table name to check
 * @param {string} userId - User ID
 * @param {string} column - Column to check (e.g., 'story_hash', 'letter')
 * @returns {Promise<string[]>} Array of already-seen values
 */
export async function getSeenItems(table, userId, column) {
    if (!supabase) return [];

    const { data, error } = await supabase
        .from(table)
        .select(column)
        .eq("user_id", userId);

    if (error) throw error;
    return data?.map((row) => row[column]) || [];
}

/**
 * Get user profile from Supabase.
 * @param {string} userId
 * @returns {Promise<object|null>}
 */
export async function getProfile(userId) {
    if (!supabase) return null;

    const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", userId)
        .single();

    if (error && error.code !== "PGRST116") throw error;
    return data;
}

export { supabase };
export default supabase;
