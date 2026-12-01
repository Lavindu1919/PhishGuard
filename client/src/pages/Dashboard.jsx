import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
    const { user } = useAuth();
    return (
        <div className="card">
            <h2>Hello, {user.name}</h2>
            <p className="muted">Dashboard statistics will appear here.</p>
        </div>
    );
}