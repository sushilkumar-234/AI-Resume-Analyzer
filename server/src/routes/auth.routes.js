import { Router } from "express";

import {
  signup,
  login,
  forgotPassword,
  verifyOTP,
  resetPassword,
} from "../controllers/auth.controller.js";

const router = Router();

// Signup API
router.post("/signup", signup);

// Login API
router.post("/login", login);

// Forgot Password APIs
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOTP);
router.post("/reset-password", resetPassword);

export default router;