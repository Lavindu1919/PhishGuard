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
}