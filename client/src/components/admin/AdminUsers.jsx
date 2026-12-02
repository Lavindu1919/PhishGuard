import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function AdminUsers() {
    const { user: me } = useAuth();

    const [page, setPage] = useState(1);
    const [data, setData] = useState({ users: [], pages: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(0);

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    useEffect(() => {
        let cancelled = false;
        setLoading(true);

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

        return () => { cancelled = true; };
    }, [page, search, refresh]);

    const applySearch = (e) => {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const clearSearch = () => {
        setSearchInput("");
        setPage(1);
        setSearch("");
    };

    const changeRole = async (u) => {
        const next = u.role === "admin" ? "user" : "admin";

        if (!window.confirm(`Change ${u.email} to "${next}"?`)) return;

        try {
            await api.patch(`/admin/users/${u.id}/role`, { role: next });
            setRefresh((n) => n + 1);
        } catch (err) {
            setError(err.response?.data?.message || "Could not change role");
        }
    };

    const removeUser = async (u) => {
        if (!window.confirm(
            `Delete ${u.email} and all of their scans? This cannot be undone.`
        )) return;

        try {
            await api.delete(`/admin/users/${u.id}`);

            if (data.users.length === 1 && page > 1) setPage(page - 1);
            else setRefresh((n) => n + 1);
        } catch (err) {
            setError(err.response?.data?.message || "Could not delete user");
        }
    };

    return (
        <div className="card">
            <h3>Users</h3>

            <form className="filter-bar" onSubmit={applySearch}>
                <input
                    type="text"
                    placeholder="Search name or email..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    maxLength={100}
                />
                <button type="submit">Search</button>
                {search && (
                    <button type="button" className="secondary" onClick={clearSearch}>
                        Clear
                    </button>
                )}
            </form>

            <p className="muted">{data.total} user(s)</p>

            {error && <p className="error">{error}</p>}
            {loading && <p className="muted">Loading...</p>}

            {data.users.length > 0 && (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Scans</th>
                                <th>Joined</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.users.map((u) => {
                                const isMe = u.id === me.id;

                                return (
                                    <tr key={u.id}>
                                        <td>{u.name}{isMe && " (you)"}</td>
                                        <td>{u.email}</td>
                                        <td>
                                            <span className={`role-badge role-${u.role}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td>{u.scanCount}</td>
                                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <div className="row-actions">
                                                <button
                                                    className="secondary btn-sm"
                                                    disabled={isMe}
                                                    onClick={() => changeRole(u)}
                                                >
                                                    {u.role === "admin" ? "Remove admin" : "Make admin"}
                                                </button>
                                                <button
                                                    className="icon-btn"
                                                    disabled={isMe || u.role === "admin"}
                                                    onClick={() => removeUser(u)}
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