import mongoose from "mongoose";
import { z } from "zod";

import User from "../models/User.js";
import Scan from "../models/Scan.js";
import { escapeRegex } from "../utils/regex.js";

const LEVELS = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

const roleSchema = z.object({ role: z.enum(["user", "admin"]) });

// Strict 24-character hex check, then convert to an ObjectId (or null)
const toObjectId = (id) =>
    /^[0-9a-fA-F]{24}$/.test(id) ? new mongoose.Types.ObjectId(id) : null;

const getPaging = (query) => ({
    page: Math.max(1, parseInt(query.page, 10) || 1),
    limit: Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10))
});

const getSearch = (query) =>
    typeof query.search === "string" ? query.search.trim().slice(0, 100) : "";

// Start of the day 6 days ago (UTC) = 7 days including today
const sevenDaysAgo = () => {
    const since = new Date();
    since.setUTCDate(since.getUTCDate() - 6);
    since.setUTCHours(0, 0, 0, 0);
    return since;
};

const dailyCounts = (Model, since) =>
    Model.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
            $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                count: { $sum: 1 }
            }
        }
    ]);

// Always return 7 days, with 0 for days that had no activity
const fillDays = (since, rows) => {
    const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));

    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(since);
        d.setUTCDate(since.getUTCDate() + i);
        const key = d.toISOString().slice(0, 10);
        return { date: key, count: counts[key] || 0 };
    });
};

const publicUser = (u, scanCount) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role || "user",
    createdAt: u.createdAt,
    ...(scanCount !== undefined && { scanCount })
});

// GET /api/admin/stats
export const getAdminStats = async (req, res) => {
    try {
        const since = sevenDaysAgo();

        const [
            totalUsers, adminCount, totalScans, flaggedScans,
            avgRows, levelRows, scanDays, userDays, topDomains
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "admin" }),
            Scan.countDocuments(),
            Scan.countDocuments({ "reputation.status": "FLAGGED" }),
            Scan.aggregate([{ $group: { _id: null, average: { $avg: "$riskScore" } } }]),
            Scan.aggregate([{ $group: { _id: "$riskLevel", count: { $sum: 1 } } }]),
            dailyCounts(Scan, since),
            dailyCounts(User, since),
            Scan.aggregate([
                { $match: { riskLevel: { $in: ["HIGH", "CRITICAL"] } } },
                { $group: { _id: "$domain", count: { $sum: 1 } } },
                { $sort: { count: -1, _id: 1 } },
                { $limit: 5 }
            ])
        ]);

        const levels = Object.fromEntries(LEVELS.map((l) => [l, 0]));
        levelRows.forEach((r) => { levels[r._id] = r.count; });

        return res.status(200).json({
            totalUsers,
            adminCount,
            totalScans,
            flaggedScans,
            averageScore: avgRows[0] ? Math.round(avgRows[0].average) : 0,
            levels,
            scansDaily: fillDays(since, scanDays),
            usersDaily: fillDays(since, userDays),
            topDomains: topDomains.map((r) => ({ domain: r._id, count: r.count }))
        });
    } catch (error) {
        console.error("Admin stats error:", error.message);
        return res.status(500).json({ message: "Could not load statistics" });
    }
};

// GET /api/admin/users?page=1&limit=10&search=
export const getUsers = async (req, res) => {
    try {
        const { page, limit } = getPaging(req.query);
        const search = getSearch(req.query);

        const filter = {};
        if (search) {
            const rx = { $regex: escapeRegex(search), $options: "i" };
            filter.$or = [{ name: rx }, { email: rx }];
        }

        const [users, total] = await Promise.all([
            User.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .select("name email role createdAt"),
            User.countDocuments(filter)
        ]);

        // Scan counts for just the users on this page
        const counts = await Scan.aggregate([
            { $match: { userId: { $in: users.map((u) => u._id) } } },
            { $group: { _id: "$userId", n: { $sum: 1 } } }
        ]);
        const countMap = new Map(counts.map((c) => [c._id.toString(), c.n]));

        return res.status(200).json({
            users: users.map((u) => publicUser(u, countMap.get(u._id.toString()) || 0)),
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error("Admin users error:", error.message);
        return res.status(500).json({ message: "Could not load users" });
    }
};

// PATCH /api/admin/users/:id/role
export const updateUserRole = async (req, res) => {
    try {
        const targetId = toObjectId(req.params.id);

        if (!targetId) {
            return res.status(400).json({ message: "Invalid user ID" });
        }

        const body = roleSchema.safeParse(req.body);

        if (!body.success) {
            return res.status(400).json({ message: "Role must be 'user' or 'admin'" });
        }

        // This also guarantees at least one admin always remains
        if (targetId.equals(req.user._id)) {
            return res.status(400).json({ message: "You cannot change your own role" });
        }

        const user = await User.findByIdAndUpdate(
            targetId,
            { role: body.data.role },
            { new: true, runValidators: true }
        ).select("name email role createdAt");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ user: publicUser(user) });
    } catch (error) {
        console.error("Admin role error:", error.message);
        return res.status(500).json({ message: "Could not update role" });
    }
};

// DELETE /api/admin/users/:id  (also deletes that user's scans)
export const deleteUser = async (req, res) => {
    try {
        const targetId = toObjectId(req.params.id);

        if (!targetId) {
            return res.status(400).json({ message: "Invalid user ID" });
        }

        if (targetId.equals(req.user._id)) {
            return res.status(400).json({ message: "You cannot delete your own account here" });
        }

        const target = await User.findById(targetId).select("role");

        if (!target) {
            return res.status(404).json({ message: "User not found" });
        }

        if (target.role === "admin") {
            return res.status(400).json({
                message: "Remove this user's admin role before deleting the account"
            });
        }

        const { deletedCount } = await Scan.deleteMany({ userId: targetId });
        await User.deleteOne({ _id: targetId });

        return res.status(200).json({ message: "User deleted", deletedScans: deletedCount });
    } catch (error) {
        console.error("Admin delete user error:", error.message);
        return res.status(500).json({ message: "Could not delete user" });
    }
};

// GET /api/admin/scans?page=1&limit=10&search=&riskLevel=
export const getAllScans = async (req, res) => {
    try {
        const { page, limit } = getPaging(req.query);
        const search = getSearch(req.query);
        const level =
            typeof req.query.riskLevel === "string" ? req.query.riskLevel.toUpperCase() : "";

        const filter = {};
        if (search) {
            const rx = { $regex: escapeRegex(search), $options: "i" };
            filter.$or = [{ url: rx }, { domain: rx }];
        }
        if (LEVELS.includes(level)) {
            filter.riskLevel = level;
        }

        const [scans, total] = await Promise.all([
            Scan.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .populate("userId", "email"),
            Scan.countDocuments(filter)
        ]);

        return res.status(200).json({
            scans: scans.map((s) => ({
                id: s._id,
                url: s.url,
                domain: s.domain,
                riskScore: s.riskScore,
                riskLevel: s.riskLevel,
                reputationStatus: s.reputation?.status || null,
                createdAt: s.createdAt,
                user: s.userId ? { id: s.userId._id, email: s.userId.email } : null
            })),
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error("Admin scans error:", error.message);
        return res.status(500).json({ message: "Could not load scans" });
    }
};

// DELETE /api/admin/scans/:id
export const deleteScanAsAdmin = async (req, res) => {
    try {
        const targetId = toObjectId(req.params.id);

        if (!targetId) {
            return res.status(400).json({ message: "Invalid scan ID" });
        }

        const scan = await Scan.findByIdAndDelete(targetId);

        if (!scan) {
            return res.status(404).json({ message: "Scan not found" });
        }

        return res.status(200).json({ message: "Scan deleted" });
    } catch (error) {
        console.error("Admin delete scan error:", error.message);
        return res.status(500).json({ message: "Could not delete scan" });
    }
};