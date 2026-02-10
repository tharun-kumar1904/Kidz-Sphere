/**
 * In-Memory Cache for AI Responses
 * 
 * Reduces API costs and improves response times by caching:
 * - Story responses (by theme hash)
 * - Quiz responses (by age group)
 * - Alphabet content (by letter)
 * - Daily activities
 * - Drawing prompts
 * 
 * Cache entries have a TTL and max size to prevent memory bloat.
 */

const DEFAULT_TTL = 30 * 60 * 1000; // 30 minutes
const MAX_CACHE_SIZE = 200;

class AICache {
    constructor() {
        this.cache = new Map();
        this.stats = { hits: 0, misses: 0, evictions: 0 };
    }

    /**
     * Generate a cache key from parameters.
     */
    _makeKey(prefix, ...parts) {
        return `${prefix}:${parts.map(p => String(p || "").toLowerCase().trim()).join(":")}`;
    }

    /**
     * Get a cached value if it exists and isn't expired.
     */
    get(prefix, ...parts) {
        const key = this._makeKey(prefix, ...parts);
        const entry = this.cache.get(key);

        if (!entry) {
            this.stats.misses++;
            return null;
        }

        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            this.stats.misses++;
            return null;
        }

        this.stats.hits++;
        entry.hitCount++;
        return entry.value;
    }

    /**
     * Store a value in the cache.
     */
    set(prefix, value, ttl = DEFAULT_TTL, ...parts) {
        this._evictIfFull();

        const key = this._makeKey(prefix, ...parts);
        this.cache.set(key, {
            value,
            createdAt: Date.now(),
            expiresAt: Date.now() + ttl,
            hitCount: 0,
        });
    }

    /**
     * Evict old entries if cache is full.
     */
    _evictIfFull() {
        if (this.cache.size < MAX_CACHE_SIZE) return;

        // Remove expired entries first
        const now = Date.now();
        for (const [key, entry] of this.cache) {
            if (now > entry.expiresAt) {
                this.cache.delete(key);
                this.stats.evictions++;
            }
        }

        // If still full, remove least-used entries
        if (this.cache.size >= MAX_CACHE_SIZE) {
            const entries = [...this.cache.entries()]
                .sort((a, b) => a[1].hitCount - b[1].hitCount);

            const toRemove = Math.floor(MAX_CACHE_SIZE * 0.2); // Remove 20%
            for (let i = 0; i < toRemove && i < entries.length; i++) {
                this.cache.delete(entries[i][0]);
                this.stats.evictions++;
            }
        }
    }

    /**
     * Get cache statistics.
     */
    getStats() {
        const total = this.stats.hits + this.stats.misses;
        return {
            size: this.cache.size,
            maxSize: MAX_CACHE_SIZE,
            hits: this.stats.hits,
            misses: this.stats.misses,
            hitRate: total > 0 ? `${Math.round((this.stats.hits / total) * 100)}%` : "0%",
            evictions: this.stats.evictions,
        };
    }

    /**
     * Clear the entire cache.
     */
    clear() {
        this.cache.clear();
        this.stats = { hits: 0, misses: 0, evictions: 0 };
    }
}

// Singleton instance
const cache = new AICache();

// ── Convenience Functions ────────────────────────────────────

export function getCachedStory(theme) {
    return cache.get("story", theme);
}

export function cacheStory(theme, story, ttl = 15 * 60 * 1000) {
    cache.set("story", story, ttl, theme);
}

export function getCachedQuiz(ageGroup) {
    return cache.get("quiz", ageGroup);
}

export function cacheQuiz(ageGroup, quiz, ttl = 10 * 60 * 1000) {
    cache.set("quiz", quiz, ttl, ageGroup);
}

export function getCachedAlphabet(letter) {
    return cache.get("alphabet", letter);
}

export function cacheAlphabet(letter, content, ttl = 60 * 60 * 1000) {
    cache.set("alphabet", content, ttl, letter);
}

export function getCachedActivities() {
    return cache.get("activities", "daily");
}

export function cacheActivities(activities, ttl = 30 * 60 * 1000) {
    cache.set("activities", activities, ttl, "daily");
}

export function getCacheStats() {
    return cache.getStats();
}

export function clearCache() {
    cache.clear();
}

export default cache;
