import { Router } from "express";

import authRoutes from "./auth.routes.js";
import resumeRoutes from "./resume.routes.js";
import analysisRoutes from "./analysis.routes.js";

const router = Router();

// API Health Check
router.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "API v1 up",
  });
});

// Authentication Routes
router.use("/auth", authRoutes);

// Resume Routes
router.use("/resumes", resumeRoutes);

// AI Analysis Routes
router.use("/analysis", analysisRoutes);

export default router;