import { useEffect, useState } from "react";
import {
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Search,
    Trash2,
    Users
} from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ConfirmModal from "../common/ConfirmModal";
import { TableSkeleton } from "../common/Skeleton";

export default function AdminUsers() {
    const { user: me } = useAuth();

    const [page, setPage] = useState(1);
    const [data, setData] = useState({ users: [], pages: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(0);

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    const [modalAction, setModalAction] = useState(null);
    const [actionBusy, setActionBusy] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const params = { page, limit: 10 };
        if (search) params.search = search;

        api.get("/admin/users", { params })
            .then((res) => {
                if (!cancelled) {
                    setData(res.data);
                    setError("");
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err.response?.data?.message || "Could not load users");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [page, search, refresh]);

    const applySearch = (e) => {
        e.preventDefault();
        setLoading(true);
        setPage(1);
        setSearch(searchInput.trim());
    };

    const clearSearch = () => {
        setSearchInput("");
        setLoading(true);
        setPage(1);
        setSearch("");
    };

    const handlePageChange = (nextPage) => {
        setLoading(true);
        setPage(nextPage);
    };

    const executeModalAction = async () => {
        if (!modalAction) return;
        setActionBusy(true);

        try {
            if (modalAction.type === "role") {
                const { user, nextRole } = modalAction;
                await api.patch(`/admin/users/${user.id}/role`, { role: nextRole });
                setModalAction(null);
                setLoading(true);
                setRefresh((n) => n + 1);
            } else if (modalAction.type === "delete") {
                const { user } = modalAction;
                await api.delete(`/admin/users/${user.id}`);
                setModalAction(null);
                setLoading(true);

                if (data.users.length === 1 && page > 1) setPage(page - 1);
                else setRefresh((n) => n + 1);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    (modalAction.type === "role"
                        ? "Could not change role"
                        : "Could not delete user")
            );
            setModalAction(null);
        } finally {
            setActionBusy(false);
        }
    };

    return (
        <div className="card">
            <div className="card-head" style={{ marginBottom: 12 }}>
                <h3 className="card-title">
                    <Users size={17} style={{ color: "var(--accent-bright)" }} />
                    Users
                </h3>
                <span className="muted small">{data.total} user(s)</span>
            </div>

            <form className="filter-bar" onSubmit={applySearch} style={{ marginTop: 0 }}>
                <div className="input-icon-wrap">
                    <Search size={16} className="input-leading" />
                    <input
                        type="text"
                        placeholder="Search name or email..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        maxLength={100}
                        aria-label="Search users"
                    />
                </div>
                <button type="submit">Search</button>
                {search && (
                    <button type="button" className="secondary" onClick={clearSearch}>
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

            {!loading && data.users.length === 0 && !error && (
                <div className="empty-state">
                    <p className="muted" style={{ margin: 0 }}>
                        No users found.
                    </p>
                </div>
            )}

            {!loading && data.users.length > 0 && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Scans</th>
                                <th>Joined</th>
                                <th style={{ textAlign: "right" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.users.map((u, idx) => {
                                const isMe = u.id === me.id;

                                return (
                                    <tr key={u.id} style={{ "--stagger": idx }}>
                                        <td>
                                            <span style={{ fontWeight: 500 }}>{u.name}</span>
                                            {isMe && (
                                                <span className="muted small" style={{ marginLeft: 6 }}>
                                                    (you)
                                                </span>
                                            )}
                                        </td>
                                        <td className="muted">{u.email}</td>
                                        <td>
                                            <span className={`role-badge role-${u.role}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="mono">{u.scanCount}</td>
                                        <td className="muted">
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </td>
                                        <td>
                                            <div className="row-actions">
                                                <button
                                                    type="button"
                                                    className="secondary btn-sm"
                                                    disabled={isMe}
                                                    onClick={() =>
                                                        setModalAction({
                                                            type: "role",
                                                            user: u,
                                                            nextRole: u.role === "admin" ? "user" : "admin"
                                                        })
                                                    }
                                                >
                                                    {u.role === "admin" ? "Remove admin" : "Make admin"}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    disabled={isMe || u.role === "admin"}
                                                    onClick={() =>
                                                        setModalAction({
                                                            type: "delete",
                                                            user: u
                                                        })
                                                    }
                                                    aria-label={`Delete ${u.email}`}
                                                    title={
                                                        u.role === "admin"
                                                            ? "Remove admin role first"
                                                            : "Delete user"
                                                    }
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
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
                open={Boolean(modalAction)}
                title={
                    modalAction?.type === "delete"
                        ? "Delete user"
                        : "Change user role"
                }
                message={
                    modalAction?.type === "delete"
                        ? `Delete ${modalAction.user.email} and all of their scans? This cannot be undone.`
                        : modalAction?.type === "role"
                            ? `Change ${modalAction.user.email} to "${modalAction.nextRole}"?`
                            : ""
                }
                confirmLabel={
                    modalAction?.type === "delete" ? "Delete user" : "Confirm change"
                }
                danger={modalAction?.type === "delete"}
                loading={actionBusy}
                onConfirm={executeModalAction}
                onCancel={() => setModalAction(null)}
            />
        </div>
    );
}
