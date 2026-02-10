import express from "express";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Import routes
import storiesRouter from "./routes/stories.js";
import imagesRouter from "./routes/images.js";
import quizRouter from "./routes/quiz.js";
import learningRouter from "./routes/learning.js";
import userRouter from "./routes/user.js";
import agentRouter from "./routes/agent.js";

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────

// CORS — allow frontend origins (local + production)
const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:5173",
  "http://localhost:5173",
  "http://localhost:4173",
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin || allowedOrigins.some(o => origin.startsWith(o))) {
      callback(null, true);
    } else {
      callback(null, true); // Be permissive for kids app
    }
  },
  methods: ["GET", "POST"],
  credentials: true,
}));

// Request logging
app.use(morgan("dev"));

// Parse JSON bodies (with 10MB limit for base64 images)
app.use(express.json({ limit: "10mb" }));

// Rate limiting — 60 requests per minute per IP
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: {
    success: false,
    error: "Too many requests. Please wait a moment before trying again!",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", limiter);

// Stricter rate limit for AI generation endpoints (20 per minute)
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: {
    success: false,
    error: "You're creating too fast! Take a short break and try again.",
  },
});
app.use("/api/generate-*", aiLimiter);

// ─── Routes ──────────────────────────────────────────────────

app.use("/api", storiesRouter);
app.use("/api", imagesRouter);
app.use("/api", quizRouter);
app.use("/api", learningRouter);
app.use("/api", userRouter);
app.use("/api", agentRouter);

// Health check
app.get("/", (req, res) => {
  res.json({
    status: "running",
    service: "Kidz Sphere Backend",
    version: "3.0.0",
    features: ["AI Content Generation", "Agentic Monitoring", "Personalization", "Content Safety", "Response Caching"],
    endpoints: [
      "POST /api/generate-story",
      "POST /api/generate-bedtime-story",
      "POST /api/generate-image-text",
      "POST /api/generate-image-drawing",
      "POST /api/generate-quiz",
      "POST /api/save-quiz-score",
      "POST /api/generate-alphabet",
      "POST /api/generate-adventure",
      "POST /api/generate-daily-activities",
      "POST /api/generate-drawing-prompt",
      "POST /api/save-user-progress",
      "GET  /api/get-unseen-content",
      "GET  /api/user-profile",
      "POST /api/agent/track",
      "GET  /api/agent/recommendations",
      "GET  /api/agent/difficulty",
      "GET  /api/agent/insights",
      "GET  /api/agent/cache-stats",
      "POST /api/agent/clear-cache",
    ],
  });
});

// ─── Error Handling ──────────────────────────────────────────

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found.`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    error: "An unexpected error occurred. Please try again.",
  });
});

// ─── Start Server ────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║     🌟 Kidz Sphere Backend v2.0 🌟      ║
║     Running on port ${PORT}                ║
╚══════════════════════════════════════════╝
  `);

  // Check API key status
  if (process.env.GROQ_API_KEY && !process.env.GROQ_API_KEY.includes("xxx")) {
    console.log("✅ Groq API key configured");
  } else {
    console.warn("⚠️  Groq API key not configured — AI text generation will fail");
  }

  if (process.env.REPLICATE_API_TOKEN && !process.env.REPLICATE_API_TOKEN.includes("xxx")) {
    console.log("✅ Replicate API token configured");
  } else {
    console.warn("⚠️  Replicate API token not configured — AI image generation will fail");
  }

  if (process.env.SUPABASE_URL && !process.env.SUPABASE_URL.includes("your-project")) {
    console.log("✅ Supabase configured");
  } else {
    console.warn("⚠️  Supabase not configured — data persistence disabled");
  }
});
