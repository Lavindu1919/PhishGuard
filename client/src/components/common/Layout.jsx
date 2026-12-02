import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";

export default function Layout() {
    const location = useLocation();

    return (
        <div className="app-shell">
            <div className="app-backdrop" aria-hidden="true">
                <div className="ambient-orb ambient-orb-1" />
                <div className="ambient-orb ambient-orb-2" />
                <div className="ambient-orb ambient-orb-3" />
            </div>
            <Navbar />
            <main className="container page-animate" key={location.pathname}>
                <Outlet />
            </main>
        </div>
    );
}
