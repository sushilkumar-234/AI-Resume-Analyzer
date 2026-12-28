import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import apiRoutes from "./routes/index.js";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5176",
  "https://ai-resume-analyzer-one-virid-64.vercel.app",
  "https://ai-resume-analyzer-git-master-sushil-kumar1.vercel.app",
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    const isAllowed =
      !origin ||
      allowedOrigins.includes(origin) ||
      /^https:\/\/ai-resume-analyzer-[a-z0-9]+-sushil-kumar1\.vercel\.app$/.test(origin);

    if (isAllowed) return callback(null, true);

    return callback(new Error("Origin not allowed by CORS: " + origin));
  },
  credentials: true
}));

app.use(helmet());
app.use(morgan("dev"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI Resume Analyzer Backend is Running!"
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy"
  });
});

// API Routes
app.use("/api/v1", apiRoutes);

export default app;
