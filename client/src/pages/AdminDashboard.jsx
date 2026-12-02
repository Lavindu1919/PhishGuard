import { useState } from "react";
import { Activity, Radar, ShieldAlert, Users } from "lucide-react";
import AdminOverview from "../components/admin/AdminOverview";
import AdminUsers from "../components/admin/AdminUsers";
import AdminScans from "../components/admin/AdminScans";

const TABS = [
    ["overview", "Overview", Activity],
    ["users", "Users", Users],
    ["scans", "All scans", Radar]
];

export default function AdminDashboard() {
    const [tab, setTab] = useState("overview");

    return (
        <div className="stack">
            <div className="page-header">
                <div>
                    <span className="eyebrow">
                        <ShieldAlert size={13} />
                        Administration
                    </span>
                    <h2 className="page-title">Admin Console</h2>
                    <p className="page-subtitle">
                        System-wide scan telemetry, user role management, and security audit logs.
                    </p>
                </div>
            </div>

            <div className="tabs" role="tablist" aria-label="Admin sections">
                {TABS.map(([key, label, Icon]) => (
                    <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={tab === key}
                        className={tab === key ? "tab active" : "tab"}
                        onClick={() => setTab(key)}
                    >
                        <Icon size={15} />
                        <span>{label}</span>
                    </button>
                ))}
            </div>

            <div key={tab} className="page-animate">
                {tab === "overview" && <AdminOverview />}
                {tab === "users" && <AdminUsers />}
                {tab === "scans" && <AdminScans />}
            </div>
        </div>
    );
}
