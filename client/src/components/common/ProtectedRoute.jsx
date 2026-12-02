import { Navigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="auth-page">
                <div className="app-backdrop" aria-hidden="true">
                    <div className="ambient-orb ambient-orb-1" />
                    <div className="ambient-orb ambient-orb-2" />
                </div>
                <div className="auth-brand">
                    <div className="auth-emblem">
                        <ShieldCheck size={28} />
                    </div>
                    <p className="muted" style={{ margin: 0 }}>
                        Verifying session...
                    </p>
                </div>
            </div>
        );
    }

    return user ? children : <Navigate to="/login" replace />;
}
