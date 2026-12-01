import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { user, login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user) return <Navigate to="/dashboard" replace />;

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            await login(form.email, form.password);
            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <form className="card auth-card" onSubmit={handleSubmit}>
                <h2>Welcome back</h2>

                {error && <p className="error">{error}</p>}

                <label>Email</label>
                <input type="email" name="email" value={form.email}
                    onChange={handleChange} required />

                <label>Password</label>
                <input type="password" name="password" value={form.password}
                    onChange={handleChange} required />

                <button type="submit" disabled={submitting}>
                    {submitting ? "Signing in..." : "Login"}
                </button>

                <p className="muted">
                    No account? <Link to="/register">Register</Link>
                </p>
            </form>
        </div>
    );
}