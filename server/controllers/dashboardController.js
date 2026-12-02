import Scan from "../models/Scan.js";

const LEVELS = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

// GET /api/dashboard/stats
export const getStats = async (req, res) => {
    try {
        const userId = req.user._id;

        // Start of the day 6 days ago (UTC) = 7 days including today
        const since = new Date();
        since.setUTCDate(since.getUTCDate() - 6);
        since.setUTCHours(0, 0, 0, 0);

        const [summary, levelRows, dailyRows, indicatorRows] = await Promise.all([
            Scan.aggregate([
                { $match: { userId } },
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        average: { $avg: "$riskScore" },
                        highest: { $max: "$riskScore" }
                    }
                }
            ]),

            Scan.aggregate([
                { $match: { userId } },
                { $group: { _id: "$riskLevel", count: { $sum: 1 } } }
            ]),

            Scan.aggregate([
                { $match: { userId, createdAt: { $gte: since } } },
                {
                    $group: {
                        _id: {
                            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
                        },
                        count: { $sum: 1 }
                    }
                }
            ]),

            Scan.aggregate([
                { $match: { userId } },
                { $unwind: "$indicators" },
                { $match: { "indicators.detected": true } },
                { $group: { _id: "$indicators.name", count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 5 }
            ])
        ]);

        // Level counts, with 0 for levels that have no scans
        const levels = Object.fromEntries(LEVELS.map((l) => [l, 0]));
        levelRows.forEach((r) => { levels[r._id] = r.count; });

        // Fill in days with no scans so the chart has 7 bars
        const counts = Object.fromEntries(dailyRows.map((r) => [r._id, r.count]));
        const daily = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(since);
            d.setUTCDate(since.getUTCDate() + i);
            const key = d.toISOString().slice(0, 10);
            daily.push({ date: key, count: counts[key] || 0 });
        }

        const s = summary[0];

        return res.status(200).json({
            total: s ? s.total : 0,
            averageScore: s ? Math.round(s.average) : 0,
            highestScore: s ? s.highest : 0,
            levels,
            daily,
            topIndicators: indicatorRows.map((r) => ({ name: r._id, count: r.count }))
        });
    } catch (error) {
        console.error("Dashboard stats error:", error.message);
        return res.status(500).json({ message: "Could not load statistics" });
    }
};

// GET /api/dashboard/recent
export const getRecent = async (req, res) => {
    try {
        const scans = await Scan.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(5)
            .select("url riskScore riskLevel createdAt");

        return res.status(200).json({ scans });
    } catch (error) {
        console.error("Dashboard recent error:", error.message);
        return res.status(500).json({ message: "Could not load recent scans" });
    }
};