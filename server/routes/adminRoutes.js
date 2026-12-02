import express from "express";

import {
    getAdminStats,
    getUsers,
    updateUserRole,
    deleteUser,
    getAllScans,
    deleteScanAsAdmin
} from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";
import requireAdmin from "../middleware/adminMiddleware.js";

const router = express.Router();

// Every admin route needs a logged-in user who is an admin
router.use(protect, requireAdmin);

router.get("/stats", getAdminStats);

router.get("/users", getUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

router.get("/scans", getAllScans);
router.delete("/scans/:id", deleteScanAsAdmin);

export default router;