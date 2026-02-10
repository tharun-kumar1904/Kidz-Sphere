/**
 * Agentic AI Monitoring Layer
 * 
 * This module acts as an intelligent monitoring agent that:
 * - Tracks user activity patterns
 * - Detects repeated content
 * - Auto-adjusts difficulty based on performance 
 * - Generates learning insights
 * - Suggests fallback content on API failures
 */

import { supabase } from "./supabase.js";

// In-memory tracking (per-session, resets on server restart)
const sessionTracker = new Map();

/**
 * Get or create a session tracker for a user.
 */
function getSession(userId) {
    if (!sessionTracker.has(userId)) {
        sessionTracker.set(userId, {
            storiesGenerated: 0,
            quizzesTaken: 0,
            quizScores: [],
            skippedQuizzes: 0,
            imagesGenerated: 0,
            lettersExplored: [],
            adventureScenes: 0,
            interests: {},
            failureCount: 0,
            lastActivity: null,
            startTime: Date.now(),
        });
    }
    return sessionTracker.get(userId);
}

/**
 * Track an activity for a user.
 * @param {string} userId
 * @param {string} activity - e.g., 'story', 'quiz', 'image', 'alphabet', 'adventure'
 * @param {object} metadata - Additional data about the activity
 */
export function trackActivity(userId, activity, metadata = {}) {
    const session = getSession(userId || "anonymous");
    session.lastActivity = { type: activity, time: Date.now(), ...metadata };

    switch (activity) {
        case "story":
            session.storiesGenerated++;
            if (metadata.theme) {
                session.interests[metadata.theme] = (session.interests[metadata.theme] || 0) + 1;
            }
            break;
        case "quiz":
            session.quizzesTaken++;
            if (metadata.score !== undefined && metadata.total) {
                session.quizScores.push({ score: metadata.score, total: metadata.total, ageGroup: metadata.ageGroup });
            }
            break;
        case "quiz_skipped":
            session.skippedQuizzes++;
            break;
        case "image":
            session.imagesGenerated++;
            if (metadata.prompt) {
                // Extract interest keywords
                const words = metadata.prompt.toLowerCase().split(/\s+/);
                words.forEach(w => {
                    if (w.length > 3) session.interests[w] = (session.interests[w] || 0) + 1;
                });
            }
            break;
        case "alphabet":
            if (metadata.letter && !session.lettersExplored.includes(metadata.letter)) {
                session.lettersExplored.push(metadata.letter);
            }
            break;
        case "adventure":
            session.adventureScenes++;
            break;
        case "api_failure":
            session.failureCount++;
            break;
    }
}

/**
 * Get AI-driven recommendations based on user activity.
 * @param {string} userId
 * @returns {object} Recommendations for the user
 */
export function getRecommendations(userId) {
    const session = getSession(userId || "anonymous");
    const recommendations = [];

    // Check quiz difficulty
    if (session.quizScores.length >= 3) {
        const recentScores = session.quizScores.slice(-3);
        const avgPct = recentScores.reduce((sum, s) => sum + (s.score / s.total), 0) / recentScores.length;

        if (avgPct >= 0.9) {
            recommendations.push({
                type: "difficulty_increase",
                message: "Great job! Try a harder difficulty level — you're ready for a challenge! 🚀",
                action: "increase_difficulty",
            });
        } else if (avgPct < 0.4) {
            recommendations.push({
                type: "difficulty_decrease",
                message: "Let's try an easier level — practice makes perfect! 💪",
                action: "decrease_difficulty",
            });
        }
    }

    // Check skipped quizzes
    if (session.skippedQuizzes >= 3) {
        recommendations.push({
            type: "engagement",
            message: "Noticed you skipped some quizzes. How about a fun story instead? 📚",
            action: "suggest_story",
        });
    }

    // Suggest unexplored alphabet letters
    if (session.lettersExplored.length > 0 && session.lettersExplored.length < 26) {
        const allLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
        const unexplored = allLetters.filter(l => !session.lettersExplored.includes(l));
        if (unexplored.length > 0) {
            recommendations.push({
                type: "alphabet_progress",
                message: `You've explored ${session.lettersExplored.length}/26 letters! Try letter "${unexplored[0]}" next! 🔤`,
                action: "explore_letter",
                data: { letter: unexplored[0] },
            });
        }
    }

    // Detect top interests
    const topInterests = Object.entries(session.interests)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([topic]) => topic);

    if (topInterests.length > 0) {
        recommendations.push({
            type: "personalized_content",
            message: `You seem to like ${topInterests.join(", ")}! Want more content about that? ✨`,
            action: "personalized",
            data: { interests: topInterests },
        });
    }

    // API failure resilience
    if (session.failureCount >= 3) {
        recommendations.push({
            type: "resilience",
            message: "Some features are having trouble. Try offline activities while we fix it! 🔧",
            action: "fallback_mode",
        });
    }

    return {
        userId,
        sessionDuration: Math.floor((Date.now() - session.startTime) / 60000),
        summary: {
            storiesGenerated: session.storiesGenerated,
            quizzesTaken: session.quizzesTaken,
            imagesGenerated: session.imagesGenerated,
            lettersExplored: session.lettersExplored.length,
            adventureScenes: session.adventureScenes,
        },
        recommendations,
        topInterests,
    };
}

/**
 * Get the recommended quiz difficulty based on performance.
 * @param {string} userId
 * @param {string} currentAgeGroup
 * @returns {string} Recommended age group
 */
export function getRecommendedDifficulty(userId, currentAgeGroup) {
    const session = getSession(userId || "anonymous");
    const ageGroups = ["3-5", "6-8", "9-12"];
    const currentIndex = ageGroups.indexOf(currentAgeGroup);

    if (session.quizScores.length < 2) return currentAgeGroup;

    const recentScores = session.quizScores.slice(-3);
    const avgPct = recentScores.reduce((sum, s) => sum + (s.score / s.total), 0) / recentScores.length;

    if (avgPct >= 0.85 && currentIndex < ageGroups.length - 1) {
        return ageGroups[currentIndex + 1];
    }
    if (avgPct < 0.35 && currentIndex > 0) {
        return ageGroups[currentIndex - 1];
    }

    return currentAgeGroup;
}

/**
 * Detect if content is being repeated.
 * @param {string} content - The content to check
 * @param {string[]} history - Previous content items
 * @returns {boolean} True if content is too similar to history
 */
export function isContentRepeated(content, history) {
    if (!history || history.length === 0) return false;
    const normalizedContent = content.toLowerCase().trim();
    return history.some(item => {
        const normalizedItem = (item || "").toLowerCase().trim();
        // Exact match check
        if (normalizedItem === normalizedContent) return true;
        // Similarity check: if 80% of words overlap
        const contentWords = new Set(normalizedContent.split(/\s+/));
        const itemWords = new Set(normalizedItem.split(/\s+/));
        const overlap = [...contentWords].filter(w => itemWords.has(w)).length;
        return overlap / Math.max(contentWords.size, itemWords.size) > 0.8;
    });
}

/**
 * Generate learning insights from Supabase data.
 * @param {string} userId
 * @returns {Promise<object>}
 */
export async function getLearningInsights(userId) {
    if (!supabase || !userId) {
        return { available: false, message: "Insights unavailable — database not connected." };
    }

    try {
        // Fetch quiz history
        const { data: quizzes } = await supabase
            .from("quiz_history")
            .select("age_group, score, total, created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(20);

        // Fetch story count
        const { count: storyCount } = await supabase
            .from("story_history")
            .select("*", { count: "exact", head: true })
            .eq("user_id", userId);

        // Fetch alphabet progress
        const { data: alphabetData } = await supabase
            .from("alphabet_progress")
            .select("letter")
            .eq("user_id", userId);

        const lettersLearned = alphabetData?.map(r => r.letter) || [];
        const avgQuizScore = quizzes && quizzes.length > 0
            ? Math.round(quizzes.reduce((sum, q) => sum + (q.score / q.total) * 100, 0) / quizzes.length)
            : 0;

        return {
            available: true,
            storiesRead: storyCount || 0,
            quizzesCompleted: quizzes?.length || 0,
            averageQuizScore: avgQuizScore,
            lettersLearned: lettersLearned.length,
            lettersRemaining: 26 - lettersLearned.length,
            strengths: avgQuizScore >= 70 ? "Math is looking great!" : "Keep practicing math!",
            suggestion: lettersLearned.length < 10
                ? "Try exploring more alphabet letters!"
                : storyCount < 5
                    ? "Read more AI stories to boost vocabulary!"
                    : "You're making amazing progress! 🌟",
        };
    } catch (error) {
        console.error("Learning insights error:", error);
        return { available: false, message: "Could not load insights." };
    }
}

export default {
    trackActivity,
    getRecommendations,
    getRecommendedDifficulty,
    isContentRepeated,
    getLearningInsights,
};
