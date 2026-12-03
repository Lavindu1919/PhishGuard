import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: 2,
            maxlength: 50
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 8,
            select: false
        },
                role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },

        // Raised on every password change, which signs out older sessions
        tokenVersion: {
            type: Number,
            default: 0
        },

        // Only the hash of a reset token is stored, never the token itself
        resetTokenHash: {
            type: String,
            select: false
        },

        resetTokenExpires: {
            type: Date,
            select: false
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;