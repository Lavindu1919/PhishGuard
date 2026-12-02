import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import api from "../services/api";
import RiskBadge from "../components/common/RiskBadge";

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

    const filtersActive = filters.search || filters.riskLevel;

    useEffect(() => {
        let cancelled = false;
        setLoading(true);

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

        return () => { cancelled = true; };
    }, [page, refresh, filters]);

    const applyFilters = (e) => {
        e.preventDefault();
        setPage(1);
        setFilters({ search: searchInput.trim(), riskLevel: levelInput });
    };

    const clearFilters = () => {
        setSearchInput("");
        setLevelInput("");
        setPage(1);
        setFilters({ search: "", riskLevel: "" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this scan?")) return;

        try {
            await api.delete(`/scans/${id}`);

            if (data.scans.length === 1 && page > 1) setPage(page - 1);
            else setRefresh((n) => n + 1);
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete scan");
        }
    };

    return (
        <div className="card">
            <h2>Scan History</h2>

            <form className="filter-bar" onSubmit={applyFilters}>
                <input
                    type="text"
                    placeholder="Search URLs..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    maxLength={100}
                />
                <select value={levelInput} onChange={(e) => setLevelInput(e.target.value)}>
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

            <p className="muted">
                {data.total} scan(s) {filtersActive ? "match your filters" : "total"}
            </p>

            {error && <p className="error">{error}</p>}
            {loading && <p className="muted">Loading...</p>}

            {!loading && data.scans.length === 0 && !error && (
                <p className="muted">
                    {filtersActive ? (
                        "No scans match your filters."
                    ) : (
                        <>No scans yet. <Link to="/scanner">Scan your first URL</Link>.</>
                    )}
                </p>
            )}

            {data.scans.length > 0 && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>URL</th>
                                <th>Score</th>
                                <th>Level</th>
                                <th>Date</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.scans.map((s) => (
                                <tr key={s._id}>
                                    <td className="url-cell">
                                        <Link to={`/history/${s._id}`}>{s.url}</Link>
                                    </td>
                                    <td>{s.riskScore}</td>
                                    <td><RiskBadge level={s.riskLevel} /></td>
                                    <td>{new Date(s.createdAt).toLocaleString()}</td>
                                    <td>
                                        <button
                                            className="icon-btn"
                                            onClick={() => handleDelete(s._id)}
                                            aria-label="Delete scan"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {data.pages > 1 && (
                <div className="pagination">
                    <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                        Previous
                    </button>
                    <span className="muted">Page {page} of {data.pages}</span>
                    <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}