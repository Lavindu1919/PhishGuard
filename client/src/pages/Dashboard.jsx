import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Activity,
    AlertCircle,
    ArrowRight,
    BarChart3,
    Flame,
    PieChart as PieChartIcon,
    Radar,
    ShieldAlert,
    ShieldCheck,
    TrendingUp
} from "lucide-react";
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import RiskBadge from "../components/common/RiskBadge";
import AnimatedNumber from "../components/common/AnimatedNumber";
import { DashboardSkeleton } from "../components/common/Skeleton";

const LEVEL_COLORS = {
    LOW: "#10b981",
    MEDIUM: "#f59e0b",
    HIGH: "#f97316",
    CRITICAL: "#ef4444"
};

const tooltipStyle = {
    background: "rgba(15, 23, 42, 0.95)",
    border: "1px solid rgba(148, 163, 184, 0.25)",
    borderRadius: 10,
    color: "#f1f5f9",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5)"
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

    if (error) {
        return (
            <p className="error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
            </p>
        );
    }

    if (!stats) return <DashboardSkeleton cards={4} />;

    if (stats.total === 0) {
        return (
            <div className="card empty-state">
                <div className="empty-icon">
                    <ShieldCheck size={26} />
                </div>
                <h2 style={{ margin: 0 }}>Welcome, {user.name}</h2>
                <p className="muted" style={{ maxWidth: 420, margin: 0 }}>
                    You have no scans yet. Run your first URL inspection to populate threat statistics and trends here.
                </p>
                <Link to="/scanner" style={{ marginTop: 8 }}>
                    <button type="button" className="btn-shine">
                        <Radar size={16} />
                        <span>Scan your first URL</span>
                    </button>
                </Link>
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

    const highCritical = stats.levels.HIGH + stats.levels.CRITICAL;

    return (
        <div className="stack">
            <div className="page-header">
                <div>
                    <span className="eyebrow">
                        <Activity size={13} />
                        Security Overview
                    </span>
                    <h2 className="page-title">Hello, {user.name}</h2>
                    <p className="page-subtitle">
                        Real-time summary of your scanned links and detected risk signals.
                    </p>
                </div>
                <Link to="/scanner">
                    <button type="button" className="btn-shine">
                        <Radar size={16} />
                        <span>New scan</span>
                    </button>
                </Link>
            </div>

            <div className="stat-grid">
                <div
                    className="card card-interactive stat stagger-item"
                    style={{ "--stagger": 0, "--stat-color": "#3b82f6" }}
                >
                    <div className="stat-top">
                        <span className="muted small">Total scans</span>
                        <span className="stat-icon">
                            <Radar size={17} />
                        </span>
                    </div>
                    <span className="stat-number">
                        <AnimatedNumber value={stats.total} />
                    </span>
                    <span className="stat-hint">All inspected URLs</span>
                </div>

                <div
                    className="card card-interactive stat stagger-item"
                    style={{ "--stagger": 1, "--stat-color": "#06b6d4" }}
                >
                    <div className="stat-top">
                        <span className="muted small">Average risk score</span>
                        <span
                            className="stat-icon"
                            style={{
                                background: "rgba(6, 182, 212, 0.12)",
                                borderColor: "rgba(6, 182, 212, 0.25)",
                                color: "#22d3ee"
                            }}
                        >
                            <TrendingUp size={17} />
                        </span>
                    </div>
                    <span className="stat-number">
                        <AnimatedNumber
                            value={stats.averageScore}
                            decimals={Number.isInteger(stats.averageScore) ? 0 : 1}
                        />
                    </span>
                    <span className="stat-hint">Out of 100 risk points</span>
                </div>

                <div
                    className="card card-interactive stat stagger-item"
                    style={{ "--stagger": 2, "--stat-color": "#f97316" }}
                >
                    <div className="stat-top">
                        <span className="muted small">Highest score</span>
                        <span
                            className="stat-icon"
                            style={{
                                background: "rgba(249, 115, 22, 0.12)",
                                borderColor: "rgba(249, 115, 22, 0.25)",
                                color: "#fb923c"
                            }}
                        >
                            <Flame size={17} />
                        </span>
                    </div>
                    <span className="stat-number">
                        <AnimatedNumber value={stats.highestScore} />
                    </span>
                    <span className="stat-hint">Peak threat detected</span>
                </div>

                <div
                    className="card card-interactive stat stagger-item"
                    style={{ "--stagger": 3, "--stat-color": "#ef4444" }}
                >
                    <div className="stat-top">
                        <span className="muted small">High / critical</span>
                        <span
                            className="stat-icon"
                            style={{
                                background: "rgba(239, 68, 68, 0.12)",
                                borderColor: "rgba(239, 68, 68, 0.25)",
                                color: "#f87171"
                            }}
                        >
                            <ShieldAlert size={17} />
                        </span>
                    </div>
                    <span className="stat-number">
                        <AnimatedNumber value={highCritical} />
                    </span>
                    <span className="stat-hint">Elevated risk URLs</span>
                </div>
            </div>

            <div className="chart-grid">
                <div className="card stagger-item" style={{ "--stagger": 4 }}>
                    <div className="card-head">
                        <h3 className="card-title">
                            <PieChartIcon size={17} style={{ color: "var(--accent-bright)" }} />
                            Scans by risk level
                        </h3>
                    </div>
                    <div className="chart-box">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={levelData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={58}
                                    outerRadius={92}
                                    paddingAngle={3}
                                    stroke="none"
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

                <div className="card stagger-item" style={{ "--stagger": 5 }}>
                    <div className="card-head">
                        <h3 className="card-title">
                            <BarChart3 size={17} style={{ color: "var(--accent-bright)" }} />
                            Scans in the last 7 days
                        </h3>
                    </div>
                    <div className="chart-box">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dailyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                                <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                                <Tooltip
                                    contentStyle={tooltipStyle}
                                    cursor={{ fill: "rgba(59, 130, 246, 0.08)" }}
                                />
                                <Bar dataKey="count" name="Scans" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="chart-grid">
                <div className="card stagger-item" style={{ "--stagger": 6 }}>
                    <div className="card-head">
                        <h3 className="card-title">
                            <ShieldAlert size={17} style={{ color: "#fb923c" }} />
                            Most common warning signs
                        </h3>
                    </div>
                    {stats.topIndicators.length === 0 ? (
                        <p className="muted">No warning signs detected yet.</p>
                    ) : (
                        <div className="chart-box">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.topIndicators} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                                    <XAxis type="number" allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={135}
                                        stroke="#94a3b8"
                                        fontSize={12}
                                    />
                                    <Tooltip
                                        contentStyle={tooltipStyle}
                                        cursor={{ fill: "rgba(249, 115, 22, 0.08)" }}
                                    />
                                    <Bar dataKey="count" name="Scans" fill="#f97316" radius={[0, 6, 6, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                <div className="card stagger-item" style={{ "--stagger": 7 }}>
                    <div className="card-head">
                        <h3 className="card-title">Recent scans</h3>
                        <Link
                            to="/history"
                            className="small"
                            style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                        >
                            View all <ArrowRight size={14} />
                        </Link>
                    </div>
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
                </div>
            </div>
        </div>
    );
}
