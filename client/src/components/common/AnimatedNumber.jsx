import { useEffect, useState } from "react";

/**
 * Smoothly counts from 0 to `value` using requestAnimationFrame.
 */
export default function AnimatedNumber({ value, duration = 650, decimals = 0 }) {
    const target = Number(value) || 0;
    const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const [display, setDisplay] = useState(prefersReduced ? target : 0);

    useEffect(() => {
        if (prefersReduced) return;

        let frameId;
        const start = performance.now();

        const tick = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(target * eased);

            if (progress < 1) {
                frameId = requestAnimationFrame(tick);
            } else {
                setDisplay(target);
            }
        };

        frameId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frameId);
    }, [target, duration, prefersReduced]);

    const shown = prefersReduced ? target : display;
    return <>{decimals > 0 ? shown.toFixed(decimals) : Math.round(shown)}</>;
}
