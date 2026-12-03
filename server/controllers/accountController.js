import bcrypt from "bcryptjs";
import { z } from "zod";

import User from "../models/User.js";
import { passwordSchema } from "../utils/passwordSchema.js";
import { sendToken } from "../utils/authToken.js";
import { publicUser } from "../utils/publicUser.js";
import { createResetToken, hashResetToken, buildResetLink } from "../utils/resetToken.js";
import { sendPasswordResetEmail } from "../services/emailService.js";

const profileSchema = z.object({
    name: z.string().trim().min(2).max(50)
});

const changePasswordSchema = z.object({
    currentPassword: z.string().min(1).max(72),
    newPassword: passwordSchema
});

const forgotSchema = z.object({
    email: z.string().trim().toLowerCase().email().max(254)
});

const resetSchema = z.object({
    token: z.string().regex(/^[0-9a-f]{64}$/),
    password: passwordSchema
});

// PATCH /api/auth/profile
export const updateProfile = async (req, res) => {
    try {
        const validation = profileSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({ message: "Name must be 2 to 50 characters" });
        }

        req.user.name = validation.data.name;
        await User.updateOne({ _id: req.user._id }, { name: validation.data.name });

        return res.status(200).json({
            message: "Profile updated",
            user: publicUser(req.user)
        });
    } catch (error) {
        console.error("Profile update error:", error.message);
        return res.status(500).json({ message: "Could not update profile" });
    }
};

// PUT /api/auth/password
export const changePassword = async (req, res) => {
    try {
        const validation = changePasswordSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "New password must be 8 to 72 characters"
            });
        }

        const { currentPassword, newPassword } = validation.data;
        const user = await User.findById(req.user._id).select("+password");

        if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
            // 400, not 401: the session is fine, only the typed password is wrong
            return res.status(400).json({ message: "Current password is incorrect" });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different from the current one"
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        user.resetTokenHash = undefined;
        user.resetTokenExpires = undefined;
        await user.save();

        // Keep this browser signed in; all other sessions are now invalid
        sendToken(user, res);

        return res.status(200).json({ message: "Password changed" });
    } catch (error) {
        console.error("Change password error:", error.message);
        return res.status(500).json({ message: "Could not change password" });
    }
};

const issueResetLink = async (email) => {
    const { token, hash, expires } = createResetToken();

    const user = await User.findOneAndUpdate(
        { email },
        { resetTokenHash: hash, resetTokenExpires: expires }
    );

    if (user) {
        await sendPasswordResetEmail(user.email, buildResetLink(token));
    }
};

// POST /api/auth/forgot-password
export const forgotPassword = (req, res) => {
    const validation = forgotSchema.safeParse(req.body);

    if (!validation.success) {
        return res.status(400).json({ message: "Enter a valid email address" });
    }

    // Not awaited: the reply and its timing are the same whether or not the
    // account exists, so this form cannot be used to discover accounts
    issueResetLink(validation.data.email).catch((error) =>
        console.error("Forgot password error:", error.message)
    );

    return res.status(200).json({
        message: "If an account exists for that email, a reset link has been sent."
    });
};

// POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
    try {
        const validation = resetSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Invalid reset link, or password is not 8 to 72 characters"
            });
        }

        const { token, password } = validation.data;
        const hashedPassword = await bcrypt.hash(password, 12);

        // Match and clear the token in one step, so a link works only once
        const user = await User.findOneAndUpdate(
            {
                resetTokenHash: hashResetToken(token),
                resetTokenExpires: { $gt: new Date() }
            },
            {
                $set: { password: hashedPassword },
                $unset: { resetTokenHash: 1, resetTokenExpires: 1 },
                $inc: { tokenVersion: 1 }
            }
        );

        if (!user) {
            return res.status(400).json({
                message: "This reset link is invalid or has expired"
            });
        }

        return res.status(200).json({ message: "Password reset. You can now sign in." });
    } catch (error) {
        console.error("Reset password error:", error.message);
        return res.status(500).json({ message: "Could not reset password" });
    }
};
