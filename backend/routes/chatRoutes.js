import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { sendChatMessage } from "../controllers/chatController.js";

const router = express.Router();
router.post("/", authMiddleware, sendChatMessage);

export default router;
