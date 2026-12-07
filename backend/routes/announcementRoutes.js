import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { listPublicAnnouncements } from "../controllers/adminController.js";

const router = express.Router();
router.get("/", authMiddleware, listPublicAnnouncements);
export default router;
