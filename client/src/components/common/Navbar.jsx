import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    History,
    LayoutDashboard,
    LogOut,
    Menu,
    Radar,
    ShieldAlert,
    ShieldCheck,
    X
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = async () => {
        setMenuOpen(false);
        await logout();
        navigate("/login");
    };

    const initials = (user?.name || "U")
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const navItems = [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/scanner", label: "Scanner", icon: Radar },
        { to: "/history", label: "History", icon: History }
    ];

    if (user?.role === "admin") {
        navItems.push({ to: "/admin", label: "Admin", icon: ShieldAlert });
    }

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <NavLink to="/dashboard" className="brand" onClick={() => setMenuOpen(false)}>
                    <span className="brand-icon">
                        <ShieldCheck size={20} />
                    </span>
                    <span>PhishGuard</span>
                    <span className="brand-status">
                        <span className="pulse-dot" />
                        Live
                    </span>
                </NavLink>

                <nav className="nav-links" aria-label="Main navigation">
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) =>
                                isActive ? "nav-link active" : "nav-link"
                            }
                        >
                            <Icon size={16} />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="nav-user nav-user-desktop">
                    <NavLink to="/profile" className="user-pill" title="Your profile">
                        <span className="avatar" aria-hidden="true">
                            {initials}
                        </span>
                        <span className="user-name">{user?.name}</span>
                        {user?.role === "admin" && (
                            <span className="role-badge role-admin" style={{ fontSize: "0.65rem", padding: "1px 7px" }}>
                                Admin
                            </span>
                        )}
                    </NavLink>
                    <button
                        type="button"
                        className="secondary btn-sm"
                        onClick={handleLogout}
                    >
                        <LogOut size={14} />
                        <span>Logout</span>
                    </button>
                </div>

                <button
                    type="button"
                    className="mobile-menu-btn"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-label={menuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {menuOpen && (
                <div className="mobile-drawer">
                    {navItems.map(({ to, label, icon: Icon }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={() => setMenuOpen(false)}
                            className={({ isActive }) =>
                                isActive ? "nav-link active" : "nav-link"
                            }
                        >
                            <Icon size={17} />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                    <div className="mobile-drawer-footer">
                        <NavLink to="/profile" className="user-pill" onClick={() => setMenuOpen(false)}>
                            <span className="avatar">{initials}</span>
                            <span className="user-name">{user?.name}</span>
                        </NavLink>
                        <button type="button" className="secondary btn-sm" onClick={handleLogout}>
                            <LogOut size={14} />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            )}
        </header>
    );
}
