import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
    const { user, register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ name: "", email: "", password: "" });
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
            await register(form.name, form.email, form.password);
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
                <h2>Create your account</h2>

                {error && <p className="error">{error}</p>}

                <label>Name</label>
                <input name="name" value={form.name}
                    onChange={handleChange} minLength={2} maxLength={50} required />

                <label>Email</label>
                <input type="email" name="email" value={form.email}
                    onChange={handleChange} required />

                <label>Password (min 8 characters)</label>
                <input type="password" name="password" value={form.password}
                    onChange={handleChange} minLength={8} maxLength={72} required />

                <button type="submit" disabled={submitting}>
                    {submitting ? "Creating..." : "Register"}
                </button>

                <p className="muted">
                    Already registered? <Link to="/login">Login</Link>
                </p>
            </form>
        </div>
    );
}