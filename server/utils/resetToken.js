import crypto from "node:crypto";

export const RESET_TOKEN_MINUTES = 30;

export const hashResetToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");

export const createResetToken = () => {
    const token = crypto.randomBytes(32).toString("hex");

    return {
        token,
        hash: hashResetToken(token),
        expires: new Date(Date.now() + RESET_TOKEN_MINUTES * 60 * 1000)
    };
};

// APP_URL is the public address of the React app. It is never taken from the
// request, so an attacker cannot point reset links at their own site.
export const buildResetLink = (token) => {
    const base = (
        process.env.APP_URL ||
        (process.env.CLIENT_URL || "").split(",")[0].trim() ||
        "http://localhost:5173/PhishGuard"
    ).replace(/\/+$/, "");

    return `${base}/#/reset-password?token=${token}`;
};
