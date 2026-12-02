import mongoose from "mongoose";

const indicatorSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        points: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },

        detected: {
            type: Boolean,
            required: true
        },

        description: {
            type: String,
            required: true
        }
    },
    {
        _id: false
    }
);
const reputationSchema = new mongoose.Schema(
    {
        source: { type: String, required: true },
        status: {
            type: String,
            required: true,
            enum: ["CLEAN", "FLAGGED", "UNAVAILABLE"]
        },
        threats: { type: [String], default: [] },
        reason: { type: String },
        checkedAt: { type: Date, required: true }
    },
    { _id: false }
);

const scanSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        url: {
            type: String,
            required: true,
            maxlength: 2048
        },

        domain: {
            type: String,
            required: true
        },

        riskScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },

        riskLevel: {
            type: String,
            required: true,
            enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
        },

        status: {
            type: String,
            enum: ["COMPLETED", "FAILED"],
            default: "COMPLETED"
        },

        indicators: {
            type: [indicatorSchema],
            default: []
        },
                reputation: {
            type: reputationSchema,
            default: undefined
        }
    },
    {
        timestamps: true
    }
);

// Improve scan history queries for individual users
scanSchema.index({ userId: 1, createdAt: -1 });

const Scan = mongoose.model("Scan", scanSchema);

export default Scan;