
import express from "express";

import {
    addWardrobeItem,
    getWardrobeItems,
    updateWardrobeItem,
    deleteWardrobeItem,
    classifyClothingItem,
} from "../controllers/wardrobeController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// ── ML: Classify an image before adding to wardrobe ──────────────────────────
// POST /api/wardrobe/classify  (multipart: image file)
router.post(
    "/classify",
    authMiddleware,
    upload.single("image"),
    classifyClothingItem
);

// Add clothing item
router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    addWardrobeItem
);

// Get all wardrobe items
router.get(
    "/",
    authMiddleware,
    getWardrobeItems
);

// Update clothing item
router.put(
    "/:id",
    authMiddleware,
    upload.single("image"),
    updateWardrobeItem
);

// Delete clothing item
router.delete(
    "/:id",
    authMiddleware,
    deleteWardrobeItem
);

export default router;
