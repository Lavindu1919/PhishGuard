export function validateEnv() {
    const problems = [];

    if (!process.env.MONGO_URI) {
        problems.push("MONGO_URI is missing");
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
        problems.push("JWT_SECRET is missing");
    } else if (secret.length < 32) {
        problems.push("JWT_SECRET must be at least 32 characters");
    } else if (/replace_with|your_/i.test(secret)) {
        problems.push("JWT_SECRET is still a placeholder value");
    }

    if (problems.length > 0) {
        console.error("Environment configuration problems:");
        problems.forEach((p) => console.error(`- ${p}`));
        process.exit(1);
    }

    if (process.env.NODE_ENV === "production") {
        const missingResetVars = ["BREVO_API_KEY", "EMAIL_FROM", "APP_URL"].filter(
            (key) => !process.env[key]?.trim()
        );

        if (missingResetVars.length > 0) {
            console.warn(
                `Password reset warning: missing ${missingResetVars.join(", ")} in production.`
            );
        }
    }
}