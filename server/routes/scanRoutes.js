import express from "express";
import rateLimit from "express-rate-limit";

import {
    createScan,
    getScans,
    getScanById,
    deleteScan
} from "../controllers/scanController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

const scanLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many scans. Please try again later." }
});

// Every scan route requires login
router.use(protect);

router.post("/", scanLimiter, createScan);
router.get("/", getScans);
router.get("/:id", getScanById);
router.delete("/:id", deleteScan);

export default router;