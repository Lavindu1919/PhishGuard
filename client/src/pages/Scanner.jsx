import { useState } from "react";
import api from "../services/api";
import ScanResult from "../components/scanner/ScanResult";

export default function Scanner() {
    const [url, setUrl] = useState("");
    const [scan, setScan] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setScan(null);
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
            <div className="card">
                <h2>URL Scanner</h2>
                <p className="muted">
                    Paste a suspicious link. It is analyzed without being opened.
                </p>

                <form className="inline-form" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://example.com/login"
                        maxLength={2048}
                        required
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? "Scanning..." : "Scan URL"}
                    </button>
                </form>

                {error && <p className="error">{error}</p>}
            </div>

            {scan && <ScanResult scan={scan} />}
        </div>
    );
}