import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function Notice({ status }) {
    if (!status) return null;

    const isError = status.type === "error";
    const Icon = isError ? AlertCircle : CheckCircle2;

    return (
        <p className={isError ? "error" : "success"} role={isError ? "alert" : "status"}>
            <Icon size={16} style={{ flexShrink: 0 }} />
            <span>{status.text}</span>
        </p>
    );
}
