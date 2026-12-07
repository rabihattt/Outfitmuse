
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },

        preferredLocation: {
            name: { type: String, default: "" },
            lat: { type: Number, default: null },
            lon: { type: Number, default: null },
            country: { type: String, default: "" }
        },
        active: { type: Boolean, default: true, index: true },
        lastActiveAt: { type: Date, default: null }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;
