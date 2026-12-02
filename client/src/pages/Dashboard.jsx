import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import RiskBadge from "../components/common/RiskBadge";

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

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [recent, setRecent] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([api.get("/dashboard/stats"), api.get("/dashboard/recent")])
            .then(([s, r]) => {
                setStats(s.data);
                setRecent(r.data.scans);
            })
            .catch((err) =>
                setError(err.response?.data?.message || "Could not load dashboard")
            );
    }, []);

    if (error) return <p className="error">{error}</p>;
    if (!stats) return <p className="muted">Loading...</p>;

    if (stats.total === 0) {
        return (
            <div className="card">
                <h2>Hello, {user.name}</h2>
                <p className="muted">
                    You have no scans yet. <Link to="/scanner">Scan your first URL</Link>{" "}
                    to see statistics here.
                </p>
            </div>
        );
    }

    const levelData = Object.entries(stats.levels)
        .filter(([, count]) => count > 0)
        .map(([name, value]) => ({ name, value }));

    const dailyData = stats.daily.map((d) => ({
        label: d.date.slice(5),
        count: d.count
    }));

    return (
        <div className="stack">
            <h2 className="page-title">Hello, {user.name}</h2>

            <div className="stat-grid">
                <div className="card stat">
                    <span className="muted small">Total scans</span>
                    <span className="stat-number">{stats.total}</span>
                </div>
                <div className="card stat">
                    <span className="muted small">Average risk score</span>
                    <span className="stat-number">{stats.averageScore}</span>
                </div>
                <div className="card stat">
                    <span className="muted small">Highest score</span>
                    <span className="stat-number">{stats.highestScore}</span>
                </div>
                <div className="card stat">
                    <span className="muted small">High / critical</span>
                    <span className="stat-number">
                        {stats.levels.HIGH + stats.levels.CRITICAL}
                    </span>
                </div>
            </div>

            <div className="chart-grid">
                <div className="card">
                    <h3>Scans by risk level</h3>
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
                </div>

                <div className="card">
                    <h3>Scans in the last 7 days</h3>
                    <div className="chart-box">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dailyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="label" stroke="#94a3b8" />
                                <YAxis allowDecimals={false} stroke="#94a3b8" />
                                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#33415555" }} />
                                <Bar dataKey="count" name="Scans" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="chart-grid">
                <div className="card">
                    <h3>Most common warning signs</h3>
                    {stats.topIndicators.length === 0 ? (
                        <p className="muted">No warning signs detected yet.</p>
                    ) : (
                        <div className="chart-box">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.topIndicators} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis type="number" allowDecimals={false} stroke="#94a3b8" />
                                    <YAxis type="category" dataKey="name" width={130} stroke="#94a3b8" />
                                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#33415555" }} />
                                    <Bar dataKey="count" name="Scans" fill="#f97316" radius={[0, 4, 4, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                <div className="card">
                    <h3>Recent scans</h3>
                    <ul className="recent-list">
                        {recent.map((s) => (
                            <li key={s._id}>
                                <Link to={`/history/${s._id}`} className="recent-url">
                                    {s.url}
                                </Link>
                                <span className="recent-meta">
                                    {s.riskScore} <RiskBadge level={s.riskLevel} />
                                </span>
                            </li>
                        ))}
                    </ul>
                    <Link to="/history">View all →</Link>
                </div>
            </div>
        </div>

        
    );
    <Pie
    data={levelData}
    dataKey="value"
    nameKey="name"
    innerRadius={55}
    outerRadius={90}
    label
    isAnimationActive={false}
></Pie>

    
}