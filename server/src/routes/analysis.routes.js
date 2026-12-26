import { Router } from "express";

import { createAnalysis } from "../controllers/analysis.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

// Create AI resume analysis
router.post("/:resumeId", protect, createAnalysis);

export default router;