import express from "express";
import rateLimit from "express-rate-limit";

import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Limit repeated registration and login attempts
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Please try again later."
    }
});

const rejectGet = message => (_req, res) => {
    res.set("Allow", "POST");
    return res.status(405).json({ message });
};

// Registration
router.route("/register")
    .get(rejectGet("Registration requires a POST request with name, email, and password."))
    .post(authLimiter, registerUser);

// Login
router.route("/login")
    .get(rejectGet("Login requires a POST request with email and password."))
    .post(authLimiter, loginUser);

// Logout
router.route("/logout")
    .get(rejectGet("Logout requires a POST request."))
    .post(logoutUser);

// Get current logged-in user
router.get("/me", protect, getCurrentUser);

export default router;