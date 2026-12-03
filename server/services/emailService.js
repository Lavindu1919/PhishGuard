import { RESET_TOKEN_MINUTES } from "../utils/resetToken.js";

// Sends through Brevo's HTTPS API (many free hosts block SMTP ports)
export const sendPasswordResetEmail = async (to, link) => {
    const apiKey = process.env.BREVO_API_KEY?.trim();
    const emailFrom = process.env.EMAIL_FROM?.trim();
    const { NODE_ENV } = process.env;

    if (!apiKey || !emailFrom) {
        // Local development: show the link in the terminal instead.
        // Never in production, because logs must not hold working reset links.
        if (NODE_ENV !== "production") {
            console.log(`Password reset link for ${to}: ${link}`);
            return;
        }

        throw new Error("BREVO_API_KEY or EMAIL_FROM is not configured");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "api-key": apiKey,
            "content-type": "application/json"
        },
        body: JSON.stringify({
            sender: { name: "PhishGuard", email: emailFrom },
            to: [{ email: to }],
            subject: "Reset your PhishGuard password",
            textContent: [
                "We received a request to reset your PhishGuard password.",
                "",
                `Open this link within ${RESET_TOKEN_MINUTES} minutes to choose a new one:`,
                link,
                "",
                "If you did not ask for this, you can ignore this email."
            ].join("\n")
        }),
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        const errorBody = await response.text().catch(() => "");
        const details = errorBody ? `: ${errorBody.slice(0, 300)}` : "";
        throw new Error(`Email service responded with status ${response.status}${details}`);
    }
};
