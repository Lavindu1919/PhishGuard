import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";
import api from "../services/api";
import ScanResult from "../components/scanner/ScanResult";
import { DetailSkeleton } from "../components/common/Skeleton";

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
            <div>
                <Link
                    to="/history"
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.9rem" }}
                >
                    <ArrowLeft size={16} />
                    <span>Back to history</span>
                </Link>
            </div>
            {error && (
                <p className="error" role="alert">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </p>
            )}
            {!scan && !error && <DetailSkeleton />}
            {scan && <ScanResult scan={scan} />}
        </div>
    );
}
