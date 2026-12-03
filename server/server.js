import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import scanRoutes from "./routes/scanRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import { validateEnv } from "./utils/env.js";

validateEnv();

const app = express();

// Behind a hosting proxy the real client IP is in X-Forwarded-For.
// Only trust it in production, or clients could fake their IP in development.
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

// Helmet defaults, except "upgrade-insecure-requests" is turned off locally
// (it breaks http://localhost in some browsers). It stays on in production.
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            "upgrade-insecure-requests":
                process.env.NODE_ENV === "production" ? [] : null
        }
    }
}));

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

// In local development, also allow the frontend on any localhost port
if (process.env.NODE_ENV !== "production") {
    allowedOrigins.push(/^http:\/\/(localhost|127\.0\.0\.1):\d+$/);
}

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Health check for the hosting platform (before the rate limiter)
app.get("/api", (req, res) => {
    res.json({ message: "Welcome to PhishGuard API", status: "Running" });
});

// Serve the built React app (exists only after `npm run build` in client/)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(__dirname, "..", "client", "dist");

if (fs.existsSync(clientDist)) {
    app.use("/PhishGuard", express.static(clientDist));
    app.use(express.static(clientDist));

    // Any other GET (e.g. /dashboard on refresh) gets index.html so React Router can handle it
    app.use((req, res, next) => {
        if (req.method !== "GET" || req.path.startsWith("/api")) return next();
        res.sendFile(path.join(clientDist, "index.html"));
    });
}

// General limit; auth and scan routes have stricter ones of their own
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false
});

app.use("/api", apiLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/scans", scanRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
    res.json({ message: "Welcome to PhishGuard API", status: "Running" });
});

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();