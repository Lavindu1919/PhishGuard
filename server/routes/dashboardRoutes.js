import express from "express";
import { getStats, getRecent } from "../controllers/dashboardController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/stats", getStats);
router.get("/recent", getRecent);

export default router;