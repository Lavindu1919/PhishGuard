import { useState } from "react";
import AdminOverview from "../components/admin/AdminOverview";
import AdminUsers from "../components/admin/AdminUsers";
import AdminScans from "../components/admin/AdminScans";

const TABS = [
    ["overview", "Overview"],
    ["users", "Users"],
    ["scans", "All scans"]
];

export default function AdminDashboard() {
    const [tab, setTab] = useState("overview");

    return (
        <div className="stack">
            <h2 className="page-title">Admin dashboard</h2>

            <div className="tabs">
                {TABS.map(([key, label]) => (
                    <button
                        key={key}
                        className={tab === key ? "tab active" : "tab"}
                        onClick={() => setTab(key)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {tab === "overview" && <AdminOverview />}
            {tab === "users" && <AdminUsers />}
            {tab === "scans" && <AdminScans />}
        </div>
    );
}