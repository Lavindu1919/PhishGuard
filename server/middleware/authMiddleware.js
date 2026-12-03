import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { isTokenCurrent } from "../utils/authToken.js";

const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.phishguard_token;

        if (!token) {
            return res.status(401).json({
                message: "Authentication required. Please log in."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        // Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });

        // Find the user associated with the token
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                message: "User account not found"
            });
        }

        if (!isTokenCurrent(decoded, user)) {
            return res.status(401).json({
                message: "Your session has ended. Please log in again."
            });
        }

        // Make user information available to the next handler
        req.user = user;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired authentication token"
        });
    }
};

export default protect;