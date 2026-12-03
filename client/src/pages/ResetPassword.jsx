import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import AuthShell from "../components/common/AuthShell";
import Notice from "../components/common/Notice";
import PasswordField from "../components/common/PasswordField";

export default function ResetPassword() {
    const [params] = useSearchParams();
    const token = params.get("token");
    const { clearSession } = useAuth();

    const [form, setForm] = useState({ password: "", confirm: "" });
    const [status, setStatus] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus(null);

        if (form.password !== form.confirm) {
            setStatus({ type: "error", text: "Passwords do not match" });
            return;
        }

        setSubmitting(true);

        try {
            const res = await api.post("/auth/reset-password", { token, password: form.password });
            clearSession();
            setDone(true);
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
                    <h2>Choose a new password</h2>
                </div>

                <Notice
                    status={token ? status : { type: "error", text: "This reset link is incomplete" }}
                />

                {token && !done && (
                    <>
                        <PasswordField
                            id="reset-password"
                            name="password"
                            label="New password (min 8 characters)"
                            value={form.password}
                            onChange={handleChange}
                            minLength={8}
                            maxLength={72}
                            autoComplete="new-password"
                        />
                        <PasswordField
                            id="reset-confirm"
                            name="confirm"
                            label="Confirm new password"
                            value={form.confirm}
                            onChange={handleChange}
                            maxLength={72}
                            autoComplete="new-password"
                        />
                        <button type="submit" className="btn-shine" disabled={submitting}>
                            {submitting && <Loader2 size={16} className="spin" />}
                            <span>{submitting ? "Saving..." : "Reset password"}</span>
                        </button>
                    </>
                )}

                <p className="auth-footer">
                    {done ? (
                        <Link to="/login">Sign in</Link>
                    ) : (
                        <Link to="/forgot-password">Request a new link</Link>
                    )}
                </p>
            </form>
        </AuthShell>
    );
}
