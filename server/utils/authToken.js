import jwt from "jsonwebtoken";
import { cookieOptions } from "./cookies.js";

// Generate JWT and store it in a cookie
export const sendToken = (user, res) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
        { userId: user._id.toString(), version: user.tokenVersion || 0 },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

    res.cookie("phishguard_token", token, cookieOptions);
};

// Tokens issued before versions existed count as version 0
export const isTokenCurrent = (decoded, user) =>
    (decoded.version || 0) === (user.tokenVersion || 0);
