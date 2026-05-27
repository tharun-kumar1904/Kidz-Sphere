const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

/**
 * Generic fetch wrapper with error handling.
 */
async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;

    const res = await fetch(url, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        ...options,
    });

    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `API error: ${res.status}`);
    }

    return res.json();
}

// ─── Story APIs ──────────────────────────────────────────────

export async function generateStory(age?: number, theme?: string, userId?: string) {
    return apiFetch<{
        success: boolean;
        story: { title: string; content: string; moral?: string };
    }>("/generate-story", {
        method: "POST",
        body: JSON.stringify({ age, theme, userId }),
    });
}

export async function generateBedtimeStory(
    character: string,
    place: string,
    object: string,
    userId?: string
) {
    return apiFetch<{
        success: boolean;
        story: { title: string; content: string };
    }>("/generate-bedtime-story", {
        method: "POST",
        body: JSON.stringify({ character, place, object, userId }),
    });
}

// ─── Image APIs ──────────────────────────────────────────────

export async function generateImageFromText(prompt: string, userId?: string) {
    return apiFetch<{
        success: boolean;
        imageUrl: string;
        prompt: string;
    }>("/generate-image-text", {
        method: "POST",
        body: JSON.stringify({ prompt, userId }),
    });
}

export async function generateImageFromDrawing(
    drawing: string,
    description?: string,
    userId?: string
) {
    return apiFetch<{
        success: boolean;
        imageUrl: string;
    }>("/generate-image-drawing", {
        method: "POST",
        body: JSON.stringify({ drawing, description, userId }),
    });
}

// ─── Quiz APIs ───────────────────────────────────────────────

export interface QuizQuestion {
    question: string;
    answer: string;
    hint?: string;
    encouragement?: string;
    explanation?: string;
}

export async function generateQuiz(ageGroup: string, count?: number, userId?: string) {
    return apiFetch<{
        success: boolean;
        quiz: {
            questions: QuizQuestion[];
            ageGroup: string;
            topic: string;
        };
        fallback?: boolean;
    }>("/generate-quiz", {
        method: "POST",
        body: JSON.stringify({ ageGroup, count, userId }),
    });
}

export async function saveQuizScore(
    userId: string,
    ageGroup: string,
    score: number,
    total: number
) {
    return apiFetch<{ success: boolean }>("/save-quiz-score", {
        method: "POST",
        body: JSON.stringify({ userId, ageGroup, score, total }),
    });
}

// ─── Learning APIs ───────────────────────────────────────────

export interface AlphabetContent {
    letter: string;
    word: string;
    explanation: string;
    activity: string;
    funFact?: string;
    pronunciation?: string;
}

export async function generateAlphabetContent(letter: string, userId?: string) {
    return apiFetch<{
        success: boolean;
        content: AlphabetContent;
    }>("/generate-alphabet", {
        method: "POST",
        body: JSON.stringify({ letter, userId }),
    });
}

export interface AdventureScene {
    title: string;
    content: string;
    choices: { text: string; id: string }[];
    isEnding?: boolean;
}

export async function generateAdventureScene(
    context?: string,
    choice?: string,
    history?: string[]
) {
    return apiFetch<{
        success: boolean;
        scene: AdventureScene;
    }>("/generate-adventure", {
        method: "POST",
        body: JSON.stringify({ context, choice, history }),
    });
}

export async function generateDailyActivities(count?: number, age?: number) {
    return apiFetch<{
        success: boolean;
        activities: { title: string; description: string; category: string }[];
    }>("/generate-daily-activities", {
        method: "POST",
        body: JSON.stringify({ count, age }),
    });
}

export async function generateDrawingPrompt() {
    return apiFetch<{
        success: boolean;
        prompt: string;
        tips?: string[];
    }>("/generate-drawing-prompt", {
        method: "POST",
    });
}

// ─── User APIs ───────────────────────────────────────────────

export async function saveUserProgress(userId: string, table: string, data: Record<string, unknown>) {
    return apiFetch<{ success: boolean }>("/save-user-progress", {
        method: "POST",
        body: JSON.stringify({ userId, table, data }),
    });
}

export async function getUnseenContent(userId: string, type: string) {
    return apiFetch<{
        success: boolean;
        seen: string[];
        unseen?: string[];
        progress?: string;
    }>(`/get-unseen-content?userId=${userId}&type=${type}`);
}

// ─── Agent APIs ──────────────────────────────────────────────

export async function trackActivity(userId: string, activity: string, metadata?: Record<string, unknown>) {
    return apiFetch<{ success: boolean }>("/agent/track", {
        method: "POST",
        body: JSON.stringify({ userId, activity, metadata }),
    }).catch(() => ({ success: false })); // Silent fail — tracking shouldn't break UX
}

export interface AgentRecommendation {
    type: string;
    message: string;
    action: string;
    data?: Record<string, unknown>;
}

export async function getRecommendations(userId: string) {
    return apiFetch<{
        success: boolean;
        sessionDuration: number;
        summary: Record<string, number>;
        recommendations: AgentRecommendation[];
        topInterests: string[];
    }>(`/agent/recommendations?userId=${userId}`);
}

export async function getRecommendedDifficulty(userId: string, currentAgeGroup: string) {
    return apiFetch<{
        success: boolean;
        recommendedAgeGroup: string;
        currentAgeGroup: string;
    }>(`/agent/difficulty?userId=${userId}&currentAgeGroup=${currentAgeGroup}`);
}

export async function getLearningInsights(userId: string) {
    return apiFetch<{
        success: boolean;
        insights: {
            available: boolean;
            storiesRead?: number;
            quizzesCompleted?: number;
            averageQuizScore?: number;
            lettersLearned?: number;
            lettersRemaining?: number;
            strengths?: string;
            suggestion?: string;
            message?: string;
        };
    }>(`/agent/insights?userId=${userId}`);
}
