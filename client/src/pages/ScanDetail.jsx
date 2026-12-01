import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import ScanResult from "../components/scanner/ScanResult";

export default function ScanDetail() {
    const { id } = useParams();
    const [scan, setScan] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get(`/scans/${id}`)
            .then((res) => setScan(res.data.scan))
            .catch((err) =>
                setError(err.response?.data?.message || "Could not load scan")
            );
    }, [id]);

    return (
        <div className="stack">
            <Link to="/history">← Back to history</Link>
            {error && <p className="error">{error}</p>}
            {!scan && !error && <p className="muted">Loading...</p>}
            {scan && <ScanResult scan={scan} />}
        </div>
    );
}