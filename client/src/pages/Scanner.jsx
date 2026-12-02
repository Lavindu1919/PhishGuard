import { useEffect, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    Link2,
    Loader2,
    Radar,
    Search,
    Sparkles,
    X
} from "lucide-react";
import api from "../services/api";
import ScanResult from "../components/scanner/ScanResult";

const SCAN_STAGES = [
    "Parsing URL syntax and domain structure",
    "Evaluating heuristic phishing indicators",
    "Checking Google Safe Browsing reputation"
];

const SAMPLE_URLS = [
    "https://github.com/login",
    "http://secure-paypal-verify.tk/account/signin"
];

export default function Scanner() {
    const [url, setUrl] = useState("");
    const [scan, setScan] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [stageIndex, setStageIndex] = useState(0);

    useEffect(() => {
        if (!loading) return;

        const t1 = setTimeout(() => setStageIndex(1), 450);
        const t2 = setTimeout(() => setStageIndex(2), 1000);
        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, [loading]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setScan(null);
        setStageIndex(0);
        setLoading(true);

        try {
            const res = await api.post("/scans", { url });
            setScan(res.data.scan);
        } catch (err) {
            setError(err.response?.data?.message || "Scan failed. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="stack">
            <div className="page-header">
                <div>
                    <span className="eyebrow">
                        <Radar size={13} />
                        Zero-Visit Inspection
                    </span>
                    <h2 className="page-title">URL Scanner</h2>
                    <p className="page-subtitle">
                        Paste a suspicious link to inspect heuristics and threat feeds without ever opening it.
                    </p>
                </div>
            </div>

            <div className="card scanner-hero">
                <form className="inline-form" onSubmit={handleSubmit} style={{ marginTop: 0 }}>
                    <div className={`input-icon-wrap ${url ? "has-trailing" : ""}`}>
                        <Link2 size={17} className="input-leading" />
                        <input
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://example.com/login"
                            maxLength={2048}
                            aria-label="URL to scan"
                            required
                        />
                        {url && !loading && (
                            <button
                                type="button"
                                className="input-trailing-btn"
                                onClick={() => setUrl("")}
                                aria-label="Clear URL"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>
                    <button type="submit" className="btn-shine" disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 size={17} className="spin" />
                                <span>Scanning...</span>
                            </>
                        ) : (
                            <>
                                <Search size={17} />
                                <span>Scan URL</span>
                            </>
                        )}
                    </button>
                </form>

                <div className="scanner-hints">
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <Sparkles size={13} style={{ color: "var(--accent-bright)" }} />
                        Try sample:
                    </span>
                    {SAMPLE_URLS.map((sample) => (
                        <button
                            key={sample}
                            type="button"
                            className="hint-chip"
                            onClick={() => setUrl(sample)}
                            disabled={loading}
                        >
                            {sample}
                        </button>
                    ))}
                </div>

                {error && (
                    <p className="error" style={{ marginTop: 16 }} role="alert">
                        <AlertCircle size={16} style={{ flexShrink: 0 }} />
                        <span>{error}</span>
                    </p>
                )}
            </div>

            {loading && (
                <div className="card radar-card page-animate" aria-live="polite">
                    <div className="radar-ring-box" aria-hidden="true">
                        <div className="radar-pulse" />
                        <div className="radar-sweep" />
                        <Radar size={30} className="radar-core" />
                    </div>
                    <div>
                        <h3 style={{ margin: "0 0 4px" }}>Analyzing link safety</h3>
                        <p className="muted small mono" style={{ wordBreak: "break-all" }}>
                            {url}
                        </p>
                        <div className="scan-steps">
                            {SCAN_STAGES.map((label, idx) => {
                                const done = idx < stageIndex;
                                const active = idx === stageIndex;
                                return (
                                    <div
                                        key={label}
                                        className={`scan-step ${done ? "done" : active ? "active" : ""}`}
                                    >
                                        {done ? (
                                            <CheckCircle2 size={15} />
                                        ) : active ? (
                                            <Loader2 size={15} className="spin" />
                                        ) : (
                                            <span
                                                style={{
                                                    width: 15,
                                                    height: 15,
                                                    display: "inline-grid",
                                                    placeItems: "center"
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        width: 6,
                                                        height: 6,
                                                        borderRadius: "50%",
                                                        background: "var(--border-strong)"
                                                    }}
                                                />
                                            </span>
                                        )}
                                        <span>{label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {scan && <ScanResult scan={scan} />}
        </div>
    );
}
