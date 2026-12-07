import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getColorRecommendations } from "../controllers/colorRecommendationController.js";

const router = express.Router();
router.get("/", authMiddleware, getColorRecommendations);

export default router;
