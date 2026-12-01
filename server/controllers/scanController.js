import mongoose from "mongoose";
import { z } from "zod";

import Scan from "../models/Scan.js";
import { validateUrl } from "../utils/urlValidator.js";
import { analyzeUrl } from "../services/urlAnalyzer.js";
import { calculateRisk } from "../services/riskScoring.js";

const scanSchema = z.object({
    url: z.string().trim().min(1).max(2048)
});

// POST /api/scans
export const createScan = async (req, res) => {
    try {
        const body = scanSchema.safeParse(req.body);

        if (!body.success) {
            return res.status(400).json({ message: "A valid URL is required" });
        }

        const check = validateUrl(body.data.url);

        if (!check.ok) {
            return res.status(400).json({ message: check.error });
        }

        const { domain, indicators } = analyzeUrl(check.url);
        const { riskScore, riskLevel } = calculateRisk(indicators);

        const scan = await Scan.create({
            userId: req.user._id,
            url: check.url.href,
            domain,
            riskScore,
            riskLevel,
            indicators
        });

        return res.status(201).json({ scan });
    } catch (error) {
        console.error("Create scan error:", error.message);
        return res.status(500).json({ message: "Scan failed" });
    }
};

// GET /api/scans?page=1&limit=10
export const getScans = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

        const filter = { userId: req.user._id };

        const [scans, total] = await Promise.all([
            Scan.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Scan.countDocuments(filter)
        ]);

        return res.status(200).json({
            scans,
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        console.error("Get scans error:", error.message);
        return res.status(500).json({ message: "Could not load scans" });
    }
};

// GET /api/scans/:id
export const getScanById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid scan ID" });
        }

        const scan = await Scan.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!scan) {
            return res.status(404).json({ message: "Scan not found" });
        }

        return res.status(200).json({ scan });
    } catch (error) {
        console.error("Get scan error:", error.message);
        return res.status(500).json({ message: "Could not load scan" });
    }
};

// DELETE /api/scans/:id
export const deleteScan = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid scan ID" });
        }

        const scan = await Scan.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!scan) {
            return res.status(404).json({ message: "Scan not found" });
        }

        return res.status(200).json({ message: "Scan deleted" });
    } catch (error) {
        console.error("Delete scan error:", error.message);
        return res.status(500).json({ message: "Could not delete scan" });
    }
};