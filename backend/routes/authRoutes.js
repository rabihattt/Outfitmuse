
import express from "express";
import {
    registerUser,
    loginUser
} from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { listMyFeedback, submitFeedback } from "../controllers/feedbackController.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Registration Route
router.post("/register", registerUser);

// Login Route
router.post("/login", loginUser);

router.post("/feedback", authMiddleware, upload.single("screenshot"), submitFeedback);
router.get("/feedback", authMiddleware, listMyFeedback);

export default router;
