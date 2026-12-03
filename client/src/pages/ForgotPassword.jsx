import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Mail } from "lucide-react";
import api from "../services/api";
import AuthShell from "../components/common/AuthShell";
import Notice from "../components/common/Notice";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus(null);
        setSubmitting(true);

        try {
            const res = await api.post("/auth/forgot-password", { email });
            setStatus({ type: "success", text: res.data.message });
        } catch (err) {
            setStatus({ type: "error", text: err.response?.data?.message || "Something went wrong" });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthShell>
            <form className="card auth-card" onSubmit={handleSubmit}>
                <div>
                    <h2>Forgot password?</h2>
                    <p className="muted small" style={{ marginTop: 4 }}>
                        Enter your email and we will send you a reset link.
                    </p>
                </div>

                <Notice status={status} />

                <div>
                    <label htmlFor="forgot-email">Email</label>
                    <div className="input-icon-wrap">
                        <Mail size={16} className="input-leading" />
                        <input
                            id="forgot-email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            autoComplete="email"
                            required
                        />
                    </div>
                </div>

                <button type="submit" className="btn-shine" disabled={submitting}>
                    {submitting && <Loader2 size={16} className="spin" />}
                    <span>{submitting ? "Sending..." : "Send reset link"}</span>
                </button>

                <p className="auth-footer">
                    <Link to="/login">Back to sign in</Link>
                </p>
            </form>
        </AuthShell>
    );
}
