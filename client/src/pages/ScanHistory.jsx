import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    History,
    Radar,
    Search,
    Trash2
} from "lucide-react";
import api from "../services/api";
import RiskBadge from "../components/common/RiskBadge";
import ConfirmModal from "../components/common/ConfirmModal";
import { TableSkeleton } from "../components/common/Skeleton";

export default function ScanHistory() {
    const [page, setPage] = useState(1);
    const [data, setData] = useState({ scans: [], pages: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(0);

    // What the user is typing vs. what is actually applied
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

        api.get("/scans", { params })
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
    }, [page, refresh, filters]);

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

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);

        try {
            await api.delete(`/scans/${deleteTarget._id}`);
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
        <div className="stack">
            <div className="page-header">
                <div>
                    <span className="eyebrow">
                        <History size={13} />
                        Archive
                    </span>
                    <h2 className="page-title">Scan History</h2>
                    <p className="page-subtitle">
                        Review previous inspections, filter by threat severity, and open full reports.
                    </p>
                </div>
                <Link to="/scanner">
                    <button type="button" className="btn-shine">
                        <Radar size={16} />
                        <span>New scan</span>
                    </button>
                </Link>
            </div>

            <div className="card">
                <form className="filter-bar" onSubmit={applyFilters} style={{ marginTop: 0 }}>
                    <div className="input-icon-wrap">
                        <Search size={16} className="input-leading" />
                        <input
                            type="text"
                            placeholder="Search URLs..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            maxLength={100}
                            aria-label="Search URLs"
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

                <p className="muted small">
                    {data.total} scan(s) {filtersActive ? "match your filters" : "total"}
                </p>

                {error && (
                    <p className="error" style={{ marginTop: 12 }} role="alert">
                        <AlertCircle size={16} />
                        <span>{error}</span>
                    </p>
                )}

                {loading && <TableSkeleton rows={6} />}

                {!loading && data.scans.length === 0 && !error && (
                    <div className="empty-state">
                        <div className="empty-icon">
                            <History size={24} />
                        </div>
                        <p className="muted" style={{ margin: 0 }}>
                            {filtersActive
                                ? "No scans match your filters."
                                : "No scans yet."}
                        </p>
                        {!filtersActive && (
                            <Link to="/scanner">
                                <button type="button" className="btn-sm">
                                    Scan your first URL
                                </button>
                            </Link>
                        )}
                    </div>
                )}

                {!loading && data.scans.length > 0 && (
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>URL</th>
                                    <th>Score</th>
                                    <th>Level</th>
                                    <th>Date</th>
                                    <th style={{ textAlign: "right" }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.scans.map((s, idx) => (
                                    <tr key={s._id} style={{ "--stagger": idx }}>
                                        <td className="url-cell" title={s.url}>
                                            <Link to={`/history/${s._id}`}>{s.url}</Link>
                                        </td>
                                        <td className="mono" style={{ fontWeight: 600 }}>
                                            {s.riskScore}
                                        </td>
                                        <td>
                                            <RiskBadge level={s.riskLevel} />
                                        </td>
                                        <td className="muted">
                                            {new Date(s.createdAt).toLocaleString()}
                                        </td>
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
                        <span className="muted small">
                            Page {page} of {data.pages}
                        </span>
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
            </div>

            <ConfirmModal
                open={Boolean(deleteTarget)}
                title="Delete scan"
                message={
                    deleteTarget
                        ? `Remove "${deleteTarget.url}" from your scan history?`
                        : ""
                }
                confirmLabel="Delete scan"
                danger
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
