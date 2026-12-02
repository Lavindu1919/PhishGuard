import { useEffect, useState } from "react";
import {
    AlertCircle,
    BarChart3,
    Globe,
    PieChart as PieChartIcon,
    Radar,
    ShieldAlert,
    ShieldCheck,
    TrendingUp,
    UserPlus,
    Users
} from "lucide-react";
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

import api from "../../services/api";
import AnimatedNumber from "../common/AnimatedNumber";
import { DashboardSkeleton } from "../common/Skeleton";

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

    if (error) {
        return (
            <p className="error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
            </p>
        );
    }

    if (!stats) return <DashboardSkeleton cards={5} />;

    const levelData = Object.entries(stats.levels)
        .filter(([, count]) => count > 0)
        .map(([name, value]) => ({ name, value }));

    return (
        <div className="stack">
            <div className="stat-grid">
                <div
                    className="card card-interactive stat stagger-item"
                    style={{ "--stagger": 0, "--stat-color": "#3b82f6" }}
                >
                    <div className="stat-top">
                        <span className="muted small">Users</span>
                        <span className="stat-icon">
                            <Users size={17} />
                        </span>
                    </div>
                    <span className="stat-number">
                        <AnimatedNumber value={stats.totalUsers} />
                    </span>
                    <span className="stat-hint">Registered accounts</span>
                </div>

                <div
                    className="card card-interactive stat stagger-item"
                    style={{ "--stagger": 1, "--stat-color": "#6366f1" }}
                >
                    <div className="stat-top">
                        <span className="muted small">Admins</span>
                        <span
                            className="stat-icon"
                            style={{
                                background: "rgba(99, 102, 241, 0.14)",
                                borderColor: "rgba(99, 102, 241, 0.3)",
                                color: "#a5b4fc"
                            }}
                        >
                            <ShieldCheck size={17} />
                        </span>
                    </div>
                    <span className="stat-number">
                        <AnimatedNumber value={stats.adminCount} />
                    </span>
                    <span className="stat-hint">Privileged operators</span>
                </div>

                <div
                    className="card card-interactive stat stagger-item"
                    style={{ "--stagger": 2, "--stat-color": "#06b6d4" }}
                >
                    <div className="stat-top">
                        <span className="muted small">Total scans</span>
                        <span
                            className="stat-icon"
                            style={{
                                background: "rgba(6, 182, 212, 0.14)",
                                borderColor: "rgba(6, 182, 212, 0.3)",
                                color: "#22d3ee"
                            }}
                        >
                            <Radar size={17} />
                        </span>
                    </div>
                    <span className="stat-number">
                        <AnimatedNumber value={stats.totalScans} />
                    </span>
                    <span className="stat-hint">Platform-wide checks</span>
                </div>

                <div
                    className="card card-interactive stat stagger-item"
                    style={{ "--stagger": 3, "--stat-color": "#ef4444" }}
                >
                    <div className="stat-top">
                        <span className="muted small">Flagged by Google</span>
                        <span
                            className="stat-icon"
                            style={{
                                background: "rgba(239, 68, 68, 0.14)",
                                borderColor: "rgba(239, 68, 68, 0.3)",
                                color: "#f87171"
                            }}
                        >
                            <ShieldAlert size={17} />
                        </span>
                    </div>
                    <span className="stat-number">
                        <AnimatedNumber value={stats.flaggedScans} />
                    </span>
                    <span className="stat-hint">Safe Browsing hits</span>
                </div>

                <div
                    className="card card-interactive stat stagger-item"
                    style={{ "--stagger": 4, "--stat-color": "#f97316" }}
                >
                    <div className="stat-top">
                        <span className="muted small">Average score</span>
                        <span
                            className="stat-icon"
                            style={{
                                background: "rgba(249, 115, 22, 0.14)",
                                borderColor: "rgba(249, 115, 22, 0.3)",
                                color: "#fb923c"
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
                    <span className="stat-hint">Mean risk score</span>
                </div>
            </div>

            <div className="chart-grid">
                <div className="card stagger-item" style={{ "--stagger": 5 }}>
                    <div className="card-head">
                        <h3 className="card-title">
                            <BarChart3 size={17} style={{ color: "var(--accent-bright)" }} />
                            Scans in the last 7 days
                        </h3>
                    </div>
                    <div className="chart-box">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={toChartData(stats.scansDaily)}>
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

                <div className="card stagger-item" style={{ "--stagger": 6 }}>
                    <div className="card-head">
                        <h3 className="card-title">
                            <UserPlus size={17} style={{ color: "#a5b4fc" }} />
                            New users in the last 7 days
                        </h3>
                    </div>
                    <div className="chart-box">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={toChartData(stats.usersDaily)}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                                <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                                <Tooltip
                                    contentStyle={tooltipStyle}
                                    cursor={{ fill: "rgba(99, 102, 241, 0.08)" }}
                                />
                                <Bar dataKey="count" name="Users" fill="#6366f1" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="chart-grid">
                <div className="card stagger-item" style={{ "--stagger": 7 }}>
                    <div className="card-head">
                        <h3 className="card-title">
                            <PieChartIcon size={17} style={{ color: "var(--accent-bright)" }} />
                            All scans by risk level
                        </h3>
                    </div>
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
                        </>
                    )}
                </div>

                <div className="card stagger-item" style={{ "--stagger": 8 }}>
                    <div className="card-head">
                        <h3 className="card-title">
                            <Globe size={17} style={{ color: "#fb923c" }} />
                            Top high-risk domains
                        </h3>
                    </div>
                    {stats.topDomains.length === 0 ? (
                        <p className="muted">No high-risk scans yet.</p>
                    ) : (
                        <ul className="recent-list" style={{ marginBottom: 0 }}>
                            {stats.topDomains.map((d) => (
                                <li key={d.domain}>
                                    <span className="recent-url">{d.domain}</span>
                                    <span className="muted small">{d.count} scan(s)</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
