import "dotenv/config";
import mongoose from "mongoose";

import User from "../models/User.js";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
    console.error("Usage: npm run make-admin -- user@example.com");
    process.exit(1);
}

if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing");
    process.exit(1);
}

try {
    await mongoose.connect(process.env.MONGO_URI);

    const user = await User.findOneAndUpdate(
        { email },
        { role: "admin" },
        { new: true }
    );

    if (!user) {
        console.error("No user found with that email. Register the account first.");
        process.exitCode = 1;
    } else {
        console.log(`${user.email} is now an admin.`);
    }
} catch (error) {
    console.error("Failed:", error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}