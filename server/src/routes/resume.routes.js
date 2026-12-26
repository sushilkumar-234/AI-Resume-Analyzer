import { Router } from "express";

import {
  uploadResumeController,
  getMyResumes,
  deleteMyResume,
} from "../controllers/resume.controller.js";

import { protect } from "../middleware/auth.middleware.js";

import { uploadResume } from "../middleware/upload.middleware.js";

const router = Router();

// Upload Resume
router.post(
  "/",
  protect,
  uploadResume,
  uploadResumeController
);

router.delete("/:resumeId", protect, deleteMyResume);

// Get All User Resumes
router.get(
  "/",
  protect,
  getMyResumes
);

export default router;
