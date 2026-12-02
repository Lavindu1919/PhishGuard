import { useEffect, useState } from "react";
import {
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Radar,
    Search,
    Trash2
} from "lucide-react";

import api from "../../services/api";
import RiskBadge from "../common/RiskBadge";
import ConfirmModal from "../common/ConfirmModal";
import { TableSkeleton } from "../common/Skeleton";

const REPUTATION_LABELS = {
    CLEAN: "Clean",
    FLAGGED: "Flagged",
    UNAVAILABLE: "Unavailable"
};

export default function AdminScans() {
    const [page, setPage] = useState(1);
    const [data, setData] = useState({ scans: [], pages: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(0);

    const [searchInput, setSearchInput] = useState("");
    const [levelInput, setLevelInput] = useState("");
    const [filters, setFilters] = useState({ search: "", riskLevel: "" });

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const filtersActive = filters.search || filters.riskLevel;

    useEffect(() => {
        let cancelled = false;

        const params = { page, limit: 10 };
        if (filters.search) params.search = filters.search;
        if (filters.riskLevel) params.riskLevel = filters.riskLevel;

        api.get("/admin/scans", { params })
            .then((res) => {
                if (!cancelled) {
                    setData(res.data);
                    setError("");
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err.response?.data?.message || "Could not load scans");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [page, filters, refresh]);

    const applyFilters = (e) => {
        e.preventDefault();
        setLoading(true);
        setPage(1);
        setFilters({ search: searchInput.trim(), riskLevel: levelInput });
    };

    const clearFilters = () => {
        setSearchInput("");
        setLevelInput("");
        setLoading(true);
        setPage(1);
        setFilters({ search: "", riskLevel: "" });
    };

    const handlePageChange = (nextPage) => {
        setLoading(true);
        setPage(nextPage);
    };

    const confirmRemoveScan = async () => {
        if (!deleteTarget) return;
        setDeleting(true);

        try {
            await api.delete(`/admin/scans/${deleteTarget.id}`);
            setDeleteTarget(null);
            setLoading(true);

            if (data.scans.length === 1 && page > 1) setPage(page - 1);
            else setRefresh((n) => n + 1);
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete scan");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="card">
            <div className="card-head" style={{ marginBottom: 12 }}>
                <h3 className="card-title">
                    <Radar size={17} style={{ color: "var(--accent-bright)" }} />
                    All scans
                </h3>
                <span className="muted small">
                    {data.total} scan(s) {filtersActive ? "match your filters" : "total"}
                </span>
            </div>

            <form className="filter-bar" onSubmit={applyFilters} style={{ marginTop: 0 }}>
                <div className="input-icon-wrap">
                    <Search size={16} className="input-leading" />
                    <input
                        type="text"
                        placeholder="Search URL or domain..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        maxLength={100}
                        aria-label="Search URL or domain"
                    />
                </div>
                <select
                    value={levelInput}
                    onChange={(e) => setLevelInput(e.target.value)}
                    aria-label="Filter by risk level"
                >
                    <option value="">All levels</option>
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                </select>
                <button type="submit">Apply</button>
                {filtersActive && (
                    <button type="button" className="secondary" onClick={clearFilters}>
                        Clear
                    </button>
                )}
            </form>

            {error && (
                <p className="error" style={{ marginTop: 12 }} role="alert">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </p>
            )}

            {loading && <TableSkeleton rows={6} />}

            {!loading && data.scans.length === 0 && !error && (
                <div className="empty-state">
                    <p className="muted" style={{ margin: 0 }}>
                        No scans found.
                    </p>
                </div>
            )}

            {!loading && data.scans.length > 0 && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>URL</th>
                                <th>Score</th>
                                <th>Level</th>
                                <th>Google</th>
                                <th>Date</th>
                                <th style={{ textAlign: "right" }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.scans.map((s, idx) => (
                                <tr key={s.id} style={{ "--stagger": idx }}>
                                    <td>{s.user?.email || "(deleted)"}</td>
                                    {/* Plain text on purpose: never make scanned URLs clickable */}
                                    <td className="url-cell" title={s.url}>{s.url}</td>
                                    <td className="mono" style={{ fontWeight: 600 }}>{s.riskScore}</td>
                                    <td><RiskBadge level={s.riskLevel} /></td>
                                    <td className="muted">{REPUTATION_LABELS[s.reputationStatus] || "-"}</td>
                                    <td className="muted">{new Date(s.createdAt).toLocaleString()}</td>
                                    <td>
                                        <div className="row-actions">
                                            <button
                                                type="button"
                                                className="icon-btn"
                                                onClick={() => setDeleteTarget(s)}
                                                aria-label="Delete scan"
                                                title="Delete scan"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {data.pages > 1 && (
                <div className="pagination">
                    <button
                        type="button"
                        className="secondary btn-sm"
                        disabled={page <= 1 || loading}
                        onClick={() => handlePageChange(page - 1)}
                    >
                        <ChevronLeft size={15} />
                        <span>Previous</span>
                    </button>
                    <span className="muted small">Page {page} of {data.pages}</span>
                    <button
                        type="button"
                        className="secondary btn-sm"
                        disabled={page >= data.pages || loading}
                        onClick={() => handlePageChange(page + 1)}
                    >
                        <span>Next</span>
                        <ChevronRight size={15} />
                    </button>
                </div>
            )}

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Delete scan"
                message={
                    deleteTarget
                        ? `Permanently delete the scan record for "${deleteTarget.url}"?`
                        : ""
                }
                confirmLabel="Delete scan"
                danger
                loading={deleting}
                onConfirm={confirmRemoveScan}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
