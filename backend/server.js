import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import styleProfileRoutes from "./routes/styleProfileRoutes.js";
import wardrobeRoutes from "./routes/wardrobeRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import colorRecommendationRoutes from "./routes/colorRecommendationRoutes.js";
import classifyRoutes from "./routes/classifyRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";

// Let a configured .env value fill an empty inherited variable, while preserving
// real secrets supplied by the hosting environment.
if (!process.env.GEMINI_API_KEY?.trim()) delete process.env.GEMINI_API_KEY;
dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });
console.info(`Gemini API key ${process.env.GEMINI_API_KEY?.trim() ? "loaded" : "missing"}`);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// User Routes
app.use("/api/auth", authRoutes);

// Admin Routes
app.use("/api/admin", adminRoutes);

// Style Profile Routes
app.use("/api/style-profile", styleProfileRoutes);

// Wardrobe Routes
app.use("/api/wardrobe", wardrobeRoutes);

// Weather Routes
app.use("/api/weather", weatherRoutes);

// AI Recommendation Routes
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/color-recommendations", colorRecommendationRoutes);

// Image Classification Route (MobileNetV3)
app.use("/api/classify", classifyRoutes);

// Authenticated Gemini fashion assistant
app.use("/api/chat", chatRoutes);
app.use("/api/announcements", announcementRoutes);

// Keep upload and request validation failures in the same JSON API shape.
app.use((error, req, res, next) => {
    if (error?.code === "LIMIT_FILE_SIZE") return res.status(413).json({ message: "Screenshot must be 5 MB or smaller." });
    if (error) return res.status(400).json({ message: error.message || "Invalid request." });
    return next();
});

// Test API
app.get("/", (req, res) => {
    res.send("OutfitMuse Backend is Running!");
});

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
