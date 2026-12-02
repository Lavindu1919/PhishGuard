import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// UX only: the server enforces admin access on every /api/admin route
export default function AdminRoute({ children }) {
    const { user } = useAuth();

    return user?.role === "admin" ? children : <Navigate to="/dashboard" replace />;
}