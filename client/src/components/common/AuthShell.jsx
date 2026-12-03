import { ShieldCheck } from "lucide-react";

// Same frame as the login and register pages
export default function AuthShell({ children }) {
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

                {children}
            </div>
        </div>
    );
}
