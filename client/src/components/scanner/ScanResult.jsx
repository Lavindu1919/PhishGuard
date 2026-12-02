import { AlertTriangle, CheckCircle2 } from "lucide-react";
import RiskBadge from "../common/RiskBadge";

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

const ADVISORY_URL = "https://developers.google.com/safe-browsing/v4/advisory";

export default function ScanResult({ scan }) {
    const detected = scan.indicators.filter((i) => i.detected);
    const passed = scan.indicators.filter((i) => !i.detected);
    const rep = scan.reputation;

    return (
        <div className="card result">
            <div className="result-head">
                <div>
                    <p className="muted small">Scanned URL</p>
                    <p className="url-text">{scan.url}</p>
                    <p className="muted small">Domain: {scan.domain}</p>
                </div>

                <div className="score-box">
                    <span className="score-number">{scan.riskScore}</span>
                    <span className="muted small">/ 100</span>
                    <RiskBadge level={scan.riskLevel} />
                </div>
            </div>

            <div className="meter">
                <div
                    className={`meter-fill fill-${scan.riskLevel.toLowerCase()}`}
                    style={{ width: `${scan.riskScore}%` }}
                />
            </div>

            <h3>Threat intelligence</h3>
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
                        <a href={ADVISORY_URL} target="_blank" rel="noopener noreferrer">
                            Google Safe Browsing
                        </a>
                    </p>
                )}
            </div>

            <h3>Warning signs ({detected.length})</h3>
            {detected.length === 0 && (
                <p className="muted">No suspicious characteristics found.</p>
            )}
            <ul className="indicator-list">
                {detected.map((i) => (
                    <li key={i.name} className="indicator bad">
                        <AlertTriangle size={18} />
                        <div>
                            <strong>{i.name}</strong> (+{i.points})
                            <p>{i.description}</p>
                        </div>
                    </li>
                ))}
            </ul>

            <h3>Checks passed ({passed.length})</h3>
            <ul className="indicator-list">
                {passed.map((i) => (
                    <li key={i.name} className="indicator good">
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