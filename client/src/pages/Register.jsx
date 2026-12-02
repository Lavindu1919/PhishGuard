import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { authErrorMessage } from "../services/auth";

export default function Register() {
    const { user, register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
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
            const signedIn = await register(form.name, form.email, form.password);
            if (signedIn) navigate("/dashboard", { replace: true });
            else navigate("/login", { replace: true, state: { confirmEmail: true } });
        } catch (err) {
            setError(authErrorMessage(err, "register"));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="app-backdrop" aria-hidden="true">
                <div className="ambient-orb ambient-orb-1" />
                <div className="ambient-orb ambient-orb-2" />
                <div className="ambient-orb ambient-orb-3" />
            </div>

            <div className="auth-wrapper">
                <div className="auth-brand">
                    <div className="auth-emblem">
                        <ShieldCheck size={30} />
                    </div>
                    <span className="eyebrow">PhishGuard Security</span>
                </div>

                <form className="card auth-card" onSubmit={handleSubmit}>
                    <div>
                        <h2>Create your account</h2>
                        <p className="muted small" style={{ marginTop: 4 }}>
                            Start analyzing suspicious links safely in seconds.
                        </p>
                    </div>

                    {error && (
                        <p className="error" role="alert">
                            <AlertCircle size={16} style={{ flexShrink: 0 }} />
                            <span>{error}</span>
                        </p>
                    )}

                    <div>
                        <label htmlFor="reg-name">Name</label>
                        <div className="input-icon-wrap">
                            <User size={16} className="input-leading" />
                            <input
                                id="reg-name"
                                name="name"
                                placeholder="Alex Mercer"
                                value={form.name}
                                onChange={handleChange}
                                minLength={2}
                                maxLength={50}
                                autoComplete="name"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="reg-email">Email</label>
                        <div className="input-icon-wrap">
                            <Mail size={16} className="input-leading" />
                            <input
                                id="reg-email"
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="reg-password">Password (min 8 characters)</label>
                        <div className="input-icon-wrap has-trailing">
                            <Lock size={16} className="input-leading" />
                            <input
                                id="reg-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="At least 8 characters"
                                value={form.password}
                                onChange={handleChange}
                                minLength={8}
                                maxLength={72}
                                autoComplete="new-password"
                                required
                            />
                            <button
                                type="button"
                                className="input-trailing-btn"
                                onClick={() => setShowPassword((s) => !s)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="btn-shine" disabled={submitting}>
                        {submitting ? (
                            <>
                                <Loader2 size={16} className="spin" />
                                <span>Creating account...</span>
                            </>
                        ) : (
                            <>
                                <span>Create account</span>
                                <ArrowRight size={16} />
                            </>
                        )}
                    </button>

                    <p className="auth-footer">
                        Already registered? <Link to="/login">Sign in</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
