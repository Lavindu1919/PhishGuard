export function DashboardSkeleton({ cards = 4 }) {
    return (
        <div className="stack">
            <div className="skeleton skeleton-line" style={{ width: 220, height: 28 }} />
            <div className="stat-grid">
                {Array.from({ length: cards }).map((_, i) => (
                    <div key={i} className="skeleton skeleton-stat" />
                ))}
            </div>
            <div className="chart-grid">
                <div className="skeleton skeleton-chart" />
                <div className="skeleton skeleton-chart" />
            </div>
        </div>
    );
}

export function TableSkeleton({ rows = 6 }) {
    return (
        <div className="stack-sm" style={{ marginTop: 14 }}>
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="skeleton skeleton-row" />
            ))}
        </div>
    );
}

export function DetailSkeleton() {
    return (
        <div className="card stack">
            <div className="skeleton skeleton-line" style={{ width: "60%", height: 22 }} />
            <div className="skeleton skeleton-line" style={{ width: "100%", height: 10 }} />
            <div className="indicator-list" style={{ marginBottom: 0 }}>
                <div className="skeleton" style={{ height: 74 }} />
                <div className="skeleton" style={{ height: 74 }} />
                <div className="skeleton" style={{ height: 74 }} />
                <div className="skeleton" style={{ height: 74 }} />
            </div>
        </div>
    );
}

