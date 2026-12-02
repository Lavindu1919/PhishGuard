import { useEffect, useState } from "react";
import {
    AlertTriangle,
    Check,
    CheckCircle2,
    Copy,
    ExternalLink,
    Globe,
    ShieldAlert,
    ShieldCheck
} from "lucide-react";
import RiskBadge from "../common/RiskBadge";
import AnimatedNumber from "../common/AnimatedNumber";

const THREAT_LABELS = {
    SOCIAL_ENGINEERING: "phishing or a deceptive site",
    MALWARE: "malware",
    UNWANTED_SOFTWARE: "unwanted software",
    POTENTIALLY_HARMFUL_APPLICATION: "a potentially harmful application"
};

const REASON_LABELS = {
    NOT_CONFIGURED: "the service is not configured",
    TIMEOUT: "the request timed out",
    RATE_LIMITED: "the rate limit was reached",
    API_ERROR: "the service returned an error",
    ERROR: "an unexpected error occurred"
};

const LEVEL_STROKE = {
    LOW: "#10b981",
    MEDIUM: "#f59e0b",
    HIGH: "#f97316",
    CRITICAL: "#ef4444"
};

const ADVISORY_URL = "https://developers.google.com/safe-browsing/v4/advisory";
const GAUGE_RADIUS = 44;
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;

export default function ScanResult({ scan }) {
    const [animatedWidth, setAnimatedWidth] = useState(0);
    const [copied, setCopied] = useState(false);

    const detected = scan.indicators.filter((i) => i.detected);
    const passed = scan.indicators.filter((i) => !i.detected);
    const rep = scan.reputation;
    const score = Math.max(0, Math.min(100, Number(scan.riskScore) || 0));
    const levelKey = scan.riskLevel.toLowerCase();
    const strokeColor = LEVEL_STROKE[scan.riskLevel] || "#3b82f6";

    useEffect(() => {
        let raf1;
        let raf2;
        raf1 = requestAnimationFrame(() => {
            setAnimatedWidth(0);
            raf2 = requestAnimationFrame(() => {
                setAnimatedWidth(score);
            });
        });
        return () => {
            cancelAnimationFrame(raf1);
            cancelAnimationFrame(raf2);
        };
    }, [score, scan.url]);

    const dashOffset =
        GAUGE_CIRCUMFERENCE - (animatedWidth / 100) * GAUGE_CIRCUMFERENCE;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(scan.url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // Clipboard unavailable in some environments
        }
    };

    return (
        <div className="card result">
            <div className="result-head">
                <div className="result-url-block">
                    <span className="eyebrow">
                        <Globe size={13} />
                        Analysis Report
                    </span>
                    <div className="url-pill">
                        <p className="url-text">{scan.url}</p>
                        <button
                            type="button"
                            className="icon-btn"
                            onClick={handleCopy}
                            title="Copy scanned URL"
                            aria-label="Copy scanned URL"
                            style={{ padding: 4 }}
                        >
                            {copied ? (
                                <Check size={14} style={{ color: "#34d399" }} />
                            ) : (
                                <Copy size={14} />
                            )}
                        </button>
                    </div>
                    <p className="muted small">
                        Domain: <span className="mono" style={{ color: "var(--text-soft)" }}>{scan.domain}</span>
                    </p>
                </div>

                <div className="gauge-box">
                    <div className="gauge" aria-label={`Risk score ${score} out of 100`}>
                        <svg viewBox="0 0 106 106">
                            <circle
                                className="gauge-track"
                                cx="53"
                                cy="53"
                                r={GAUGE_RADIUS}
                            />
                            <circle
                                className="gauge-fill"
                                cx="53"
                                cy="53"
                                r={GAUGE_RADIUS}
                                stroke={strokeColor}
                                strokeDasharray={GAUGE_CIRCUMFERENCE}
                                strokeDashoffset={dashOffset}
                                style={{ filter: `drop-shadow(0 0 8px ${strokeColor}66)` }}
                            />
                        </svg>
                        <div className="gauge-center">
                            <span className="score-number" style={{ color: strokeColor }}>
                                <AnimatedNumber value={score} duration={750} />
                            </span>
                            <span className="muted" style={{ fontSize: "0.68rem", marginTop: 2 }}>
                                / 100
                            </span>
                        </div>
                    </div>

                    <div className="stack-sm" style={{ gap: 6, alignItems: "flex-start" }}>
                        <span className="muted small">Risk Level</span>
                        <RiskBadge level={scan.riskLevel} />
                    </div>
                </div>
            </div>

            <div className="meter" aria-hidden="true">
                <div
                    className={`meter-fill fill-${levelKey}`}
                    style={{ width: `${animatedWidth}%` }}
                />
            </div>

            <h3 className="section-title">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <ShieldAlert size={16} style={{ color: "var(--accent-bright)" }} />
                    Threat intelligence
                </span>
            </h3>
            <div className="rep">
                {!rep && (
                    <p className="muted">
                        Not checked (this scan was made before reputation checks existed).
                    </p>
                )}

                {rep?.status === "FLAGGED" && (
                    <div className="indicator bad">
                        <AlertTriangle size={18} />
                        <div>
                            <strong>Reported by Google Safe Browsing</strong>
                            <p>
                                This URL appears on Google's lists for:{" "}
                                {rep.threats.map((t) => THREAT_LABELS[t] || t).join(", ")}.
                                The risk level was raised to CRITICAL. This is a possible
                                risk, not a certainty.
                            </p>
                        </div>
                    </div>
                )}

                {rep?.status === "CLEAN" && (
                    <div className="indicator good">
                        <CheckCircle2 size={18} />
                        <div>
                            <strong>Not found on Google Safe Browsing's lists</strong>
                            <p>
                                This does not guarantee the site is safe. New phishing
                                sites often are not listed yet.
                            </p>
                        </div>
                    </div>
                )}

                {rep?.status === "UNAVAILABLE" && (
                    <p className="muted">
                        The reputation check could not be completed (
                        {REASON_LABELS[rep.reason] || "unknown reason"}). The score above
                        uses URL analysis only.
                    </p>
                )}

                {(rep?.status === "FLAGGED" || rep?.status === "CLEAN") && (
                    <p className="muted small">
                        Source:{" "}
                        <a
                            href={ADVISORY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                        >
                            Google Safe Browsing
                            <ExternalLink size={12} />
                        </a>
                    </p>
                )}
            </div>

            <h3 className="section-title">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <AlertTriangle size={16} style={{ color: "#fb923c" }} />
                    Warning signs ({detected.length})
                </span>
            </h3>
            {detected.length === 0 ? (
                <p className="muted" style={{ marginBottom: 22 }}>
                    No suspicious characteristics found.
                </p>
            ) : (
                <ul className="indicator-list">
                    {detected.map((i, idx) => (
                        <li
                            key={i.name}
                            className="indicator bad stagger-item"
                            style={{ "--stagger": idx }}
                        >
                            <AlertTriangle size={18} />
                            <div>
                                <strong>{i.name}</strong>
                                <span className="points-chip">+{i.points}</span>
                                <p>{i.description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <h3 className="section-title">
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <ShieldCheck size={16} style={{ color: "#34d399" }} />
                    Checks passed ({passed.length})
                </span>
            </h3>
            <ul className="indicator-list">
                {passed.map((i, idx) => (
                    <li
                        key={i.name}
                        className="indicator good stagger-item"
                        style={{ "--stagger": idx }}
                    >
                        <CheckCircle2 size={18} />
                        <div>
                            <strong>{i.name}</strong>
                            <p>{i.description}</p>
                        </div>
                    </li>
                ))}
            </ul>

            <p className="disclaimer">
                This is a risk assessment, not proof that a site is safe or malicious.
                PhishGuard never visits the scanned site. The URL text is sent to Google
                Safe Browsing for a reputation check.
            </p>
        </div>
    );
}
