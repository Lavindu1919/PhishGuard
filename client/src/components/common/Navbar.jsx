import { NavLink, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <div className="brand">
                <ShieldCheck size={22} /> PhishGuard
            </div>

            <div className="nav-links">
                <NavLink to="/dashboard">Dashboard</NavLink>
                <NavLink to="/scanner">Scanner</NavLink>
                <NavLink to="/history">History</NavLink>
            {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
            </div>

            <div className="nav-user">
                <span>{user?.name}</span>
                <button onClick={handleLogout}>Logout</button>
            </div>
        </nav>
    );
}