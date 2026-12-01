import { AlertTriangle, CheckCircle2 } from "lucide-react";
import RiskBadge from "../common/RiskBadge";

export default function ScanResult({ scan }) {
    const detected = scan.indicators.filter((i) => i.detected);
    const passed = scan.indicators.filter((i) => !i.detected);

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
                This is a heuristic risk assessment based on the URL text only.
                It is not proof that a site is safe or malicious. The site was
                not visited.
            </p>
        </div>
    );
}