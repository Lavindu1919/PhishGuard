import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { authErrorMessage } from "../services/auth";

export default function Login() {
    const { user, login, sessionError } = useAuth();
    const navigate = useNavigate();
    const { state } = useLocation();

    const [form, setForm] = useState({ email: "", password: "" });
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
            await login(form.email, form.password);
            navigate("/dashboard");
        } catch (err) {
            setError(authErrorMessage(err, "login"));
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
                        <h2>Welcome back</h2>
                        <p className="muted small" style={{ marginTop: 4 }}>
                            Sign in to monitor URL threats and scan history.
                        </p>
                    </div>

                    {state?.confirmEmail && !error && !sessionError && (
                        <p className="muted small" role="status">Check your inbox for a confirmation link before signing in.</p>
                    )}

                    {(error || sessionError) && (
                        <p className="error" role="alert">
                            <AlertCircle size={16} style={{ flexShrink: 0 }} />
                            <span>{error || sessionError}</span>
                        </p>
                    )}

                    <div>
                        <label htmlFor="login-email">Email</label>
                        <div className="input-icon-wrap">
                            <Mail size={16} className="input-leading" />
                            <input
                                id="login-email"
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
                        <label htmlFor="login-password">Password</label>
                        <div className="input-icon-wrap has-trailing">
                            <Lock size={16} className="input-leading" />
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="current-password"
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
                                <span>Signing in...</span>
                            </>
                        ) : (
                            <>
                                <span>Sign in</span>
                                <ArrowRight size={16} />
                            </>
                        )}
                    </button>

                    <p className="auth-footer">
                        No account yet? <Link to="/register">Create one</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
