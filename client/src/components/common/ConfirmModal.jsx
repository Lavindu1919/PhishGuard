import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

/**
 * Accessible, animated confirmation dialog replacing native window.confirm.
 */
export default function ConfirmModal({
    open,
    title = "Confirm action",
    message,
    confirmLabel = "Confirm",
    danger = false,
    loading = false,
    onConfirm,
    onCancel
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => {
            if (e.key === "Escape" && !loading) onCancel();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, loading, onCancel]);

    if (!open) return null;

    return (
        <div
            className="modal-backdrop"
            onClick={() => !loading && onCancel()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="card-head" style={{ marginBottom: 10 }}>
                    <h3 id="modal-title" className="card-title">
                        <AlertTriangle
                            size={18}
                            style={{ color: danger ? "#f87171" : "#60a5fa" }}
                        />
                        {title}
                    </h3>
                    <button
                        type="button"
                        className="icon-btn"
                        onClick={onCancel}
                        disabled={loading}
                        aria-label="Close dialog"
                    >
                        <X size={16} />
                    </button>
                </div>

                <p className="muted" style={{ margin: 0, lineHeight: 1.55 }}>
                    {message}
                </p>

                <div className="modal-actions">
                    <button
                        type="button"
                        className="secondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className={danger ? "danger" : ""}
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Working..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

