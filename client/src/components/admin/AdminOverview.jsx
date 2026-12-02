import { useEffect, useState } from "react";
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

import api from "../../services/api";

const LEVEL_COLORS = {
    LOW: "#22c55e",
    MEDIUM: "#eab308",
    HIGH: "#f97316",
    CRITICAL: "#ef4444"
};

const tooltipStyle = {
    background: "#1e293b",
    border: "1px solid #334155",
    borderRadius: 8,
    color: "#e2e8f0"
};

const toChartData = (days) =>
    days.map((d) => ({ label: d.date.slice(5), count: d.count }));

export default function AdminOverview() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get("/admin/stats")
            .then((res) => setStats(res.data))
            .catch((err) =>
                setError(err.response?.data?.message || "Could not load statistics")
            );
    }, []);

    if (error) return <p className="error">{error}</p>;
    if (!stats) return <p className="muted">Loading...</p>;

    const levelData = Object.entries(stats.levels)
        .filter(([, count]) => count > 0)
        .map(([name, value]) => ({ name, value }));

    return (
        <div className="stack">
            <div className="stat-grid">
                <div className="card stat">
                    <span className="muted small">Users</span>
                    <span className="stat-number">{stats.totalUsers}</span>
                </div>
                <div className="card stat">
                    <span className="muted small">Admins</span>
                    <span className="stat-number">{stats.adminCount}</span>
                </div>
                <div className="card stat">
                    <span className="muted small">Total scans</span>
                    <span className="stat-number">{stats.totalScans}</span>
                </div>
                <div className="card stat">
                    <span className="muted small">Flagged by Google</span>
                    <span className="stat-number">{stats.flaggedScans}</span>
                </div>
                <div className="card stat">
                    <span className="muted small">Average score</span>
                    <span className="stat-number">{stats.averageScore}</span>
                </div>
            </div>

            <div className="chart-grid">
                <div className="card">
                    <h3>Scans in the last 7 days</h3>
                    <div className="chart-box">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={toChartData(stats.scansDaily)}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="label" stroke="#94a3b8" />
                                <YAxis allowDecimals={false} stroke="#94a3b8" />
                                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#33415555" }} />
                                <Bar dataKey="count" name="Scans" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card">
                    <h3>New users in the last 7 days</h3>
                    <div className="chart-box">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={toChartData(stats.usersDaily)}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="label" stroke="#94a3b8" />
                                <YAxis allowDecimals={false} stroke="#94a3b8" />
                                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#33415555" }} />
                                <Bar dataKey="count" name="Users" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="chart-grid">
                <div className="card">
                    <h3>All scans by risk level</h3>
                    {levelData.length === 0 ? (
                        <p className="muted">No scans yet.</p>
                    ) : (
                        <>
                            <div className="chart-box">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={levelData}
                                            dataKey="value"
                                            nameKey="name"
                                            innerRadius={55}
                                            outerRadius={90}
                                            label
                                            isAnimationActive={false}
                                        >
                                            {levelData.map((d) => (
                                                <Cell key={d.name} fill={LEVEL_COLORS[d.name]} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={tooltipStyle} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="legend">
                                {Object.keys(LEVEL_COLORS).map((l) => (
                                    <span key={l}>
                                        <i style={{ background: LEVEL_COLORS[l] }} /> {l}
                                    </span>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                <div className="card">
                    <h3>Top high-risk domains</h3>
                    {stats.topDomains.length === 0 ? (
                        <p className="muted">No high-risk scans yet.</p>
                    ) : (
                        <ul className="recent-list">
                            {stats.topDomains.map((d) => (
                                <li key={d.domain}>
                                    <span className="recent-url">{d.domain}</span>
                                    <span className="muted">{d.count} scan(s)</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}