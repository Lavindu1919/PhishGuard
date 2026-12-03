import { RESET_TOKEN_MINUTES } from "../utils/resetToken.js";

// Sends through Brevo's HTTPS API (many free hosts block SMTP ports)
export const sendPasswordResetEmail = async (to, link) => {
    const { BREVO_API_KEY, EMAIL_FROM, NODE_ENV } = process.env;

    if (!BREVO_API_KEY || !EMAIL_FROM) {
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
            "api-key": BREVO_API_KEY,
            "content-type": "application/json"
        },
        body: JSON.stringify({
            sender: { name: "PhishGuard", email: EMAIL_FROM },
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
        throw new Error(`Email service responded with status ${response.status}`);
    }
};
