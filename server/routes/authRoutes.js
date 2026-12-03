import express from "express";
import rateLimit from "express-rate-limit";

import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} from "../controllers/authController.js";

import {
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
} from "../controllers/accountController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Only failed logins count, so normal users are never locked out
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts. Please try again later." }
});

// Every registration counts, to slow down mass account creation
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many registrations. Please try again later." }
});

// Limits guessing of the current password from a stolen session
const changePasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts. Please try again later." }
});

// Every request counts, so nobody can flood an inbox
const forgotLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many reset requests. Please try again later." }
});

const resetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many attempts. Please try again later." }
});

router.post("/register", registerLimiter, registerUser);
router.post("/login", loginLimiter, loginUser);
router.post("/logout", logoutUser);
router.get("/me", protect, getCurrentUser);
router.patch("/profile", protect, updateProfile);
router.put("/password", protect, changePasswordLimiter, changePassword);
router.post("/forgot-password", forgotLimiter, forgotPassword);
router.post("/reset-password", resetLimiter, resetPassword);

export default router;