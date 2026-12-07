
import Wardrobe from "../models/wardrobe.js";
import cloudinary from "../config/cloudinary.js";
import { classifyByBuffer, classifyByUrl } from "../services/mlService.js";
import { logActivity } from "../services/adminActivity.js";

// Helper: Upload image to Cloudinary
const uploadToCloudinary = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "outfitmuse/wardrobe",
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        stream.end(buffer);
    });
};

// Helper: Get authenticated user ID
const getUserId = (req) => {
    return req.user?.id || req.user?._id || req.userId;
};

const normalizeOccasions = (value) => {
    const entries = Array.isArray(value) ? value : [value];
    const values = entries.flatMap((entry) => {
        if (typeof entry !== "string" || !entry.trim()) return [];
        try {
            const parsed = JSON.parse(entry);
            if (Array.isArray(parsed)) return parsed;
        } catch {}
        return entry.split(",");
    });
    return [...new Set(values.map((entry) => String(entry).trim()).filter(Boolean))];
};

// 1. ADD CLOTHING ITEM
export const addWardrobeItem = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        const { name, color, season, occasion, pattern, fabric, fit, length, styleTags, comfortType, breathable, quickDry, waterResistant } = req.body;
        let { category } = req.body;

        if (!name || !req.file) {
            return res.status(400).json({
                message: "Name and image are required"
            });
        }

        // Check Cloudinary configuration
        if (
            !process.env.CLOUDINARY_CLOUD_NAME ||
            !process.env.CLOUDINARY_API_KEY ||
            !process.env.CLOUDINARY_API_SECRET
        ) {
            return res.status(500).json({
                message: "Cloudinary configuration is missing"
            });
        }

        // ── ML Auto-classification (runs before Cloudinary upload) ──
        let mlResult = null;
        try {
            mlResult = await classifyByBuffer(
                req.file.buffer,
                req.file.originalname || "clothing.jpg"
            );

            // Auto-fill category from ML if user didn't provide one
            if (!category && mlResult.is_confident) {
                category = mlResult.wardrobe_category;
            }
        } catch (mlErr) {
            console.warn("ML classification skipped:", mlErr.message);
        }

        // Fallback category
        if (!category) {
            category = "Accessories";
        }

        const selectedOccasions = normalizeOccasions(occasion);

        // Upload image to Cloudinary
        const image = await uploadToCloudinary(req.file.buffer);

        // Save item in MongoDB
        const wardrobeItem = await Wardrobe.create({
            userId,
            name,
            category,
            garmentType: mlResult?.is_confident ? mlResult.predicted_class : "",
            classificationConfidence: mlResult?.is_confident ? mlResult.confidence : null,
            color,
            season,
            occasion: selectedOccasions.length ? selectedOccasions : ["Casual"],
            pattern,
            fabric,
            fit,
            length,
            styleTags: Array.isArray(styleTags) ? styleTags : (styleTags ? String(styleTags).split(",").map((tag) => tag.trim()).filter(Boolean) : []),
            comfortType,
            breathable: breathable === "true" ? true : breathable === "false" ? false : undefined,
            quickDry: quickDry === "true" ? true : quickDry === "false" ? false : undefined,
            waterResistant: waterResistant === "true" ? true : waterResistant === "false" ? false : undefined,
            imageUrl: image.secure_url,
            imagePublicId: image.public_id
        });
        void logActivity({ type: "Wardrobe Item Upload", userId, description: "Uploaded an item to their wardrobe.", metadata: { category } });

        return res.status(201).json({
            message: "Clothing item uploaded successfully",
            item: wardrobeItem,
            ml_classification: mlResult
                ? {
                      predicted_class:   mlResult.predicted_class,
                      wardrobe_category: mlResult.wardrobe_category,
                      confidence:        mlResult.confidence,
                      top_predictions:   mlResult.top_predictions,
                      is_confident:      mlResult.is_confident,
                  }
                : null,
        });

    } catch (error) {
        console.error("Wardrobe Upload Error:", error);

        return res.status(500).json({
            message: "Failed to upload clothing item",
            error: error.message
        });
    }
};

// 2. GET USER'S WARDROBE
export const getWardrobeItems = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        const items = await Wardrobe.find({ userId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Wardrobe items fetched successfully",
            items
        });

    } catch (error) {
        console.error("Get Wardrobe Error:", error);

        return res.status(500).json({
            message: "Failed to fetch wardrobe items",
            error: error.message
        });
    }
};

// 3. UPDATE CLOTHING ITEM
export const updateWardrobeItem = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        const item = await Wardrobe.findOne({
            _id: req.params.id,
            userId
        });

        if (!item) {
            return res.status(404).json({
                message: "Wardrobe item not found"
            });
        }

        const { name, category, garmentType, classificationConfidence, color, season, occasion, pattern, fabric, fit, length, styleTags, comfortType, breathable, quickDry, waterResistant } = req.body;

        const priorGarmentType = item.garmentType;
        if (name !== undefined) item.name = name;
        if (category !== undefined) item.category = category;
        if (garmentType !== undefined) item.garmentType = garmentType;
        if (classificationConfidence !== undefined) item.classificationConfidence = classificationConfidence;
        if (color !== undefined) item.color = color;
        if (season !== undefined) item.season = season;
        if (occasion !== undefined) item.occasion = normalizeOccasions(occasion);
        if (pattern !== undefined) item.pattern = pattern;
        if (fabric !== undefined) item.fabric = fabric;
        if (fit !== undefined) item.fit = fit;
        if (length !== undefined) item.length = length;
        if (styleTags !== undefined) item.styleTags = Array.isArray(styleTags) ? styleTags : String(styleTags).split(",").map((tag) => tag.trim()).filter(Boolean);
        if (comfortType !== undefined) item.comfortType = comfortType;
        if (breathable !== undefined) item.breathable = breathable === true || breathable === "true" ? true : breathable === false || breathable === "false" ? false : null;
        if (quickDry !== undefined) item.quickDry = quickDry === true || quickDry === "true" ? true : quickDry === false || quickDry === "false" ? false : null;
        if (waterResistant !== undefined) item.waterResistant = waterResistant === true || waterResistant === "true" ? true : waterResistant === false || waterResistant === "false" ? false : null;

        if (req.file) {
            const image = await uploadToCloudinary(req.file.buffer);

            if (item.imagePublicId) {
                await cloudinary.uploader.destroy(item.imagePublicId);
            }

            item.imageUrl = image.secure_url;
            item.imagePublicId = image.public_id;
        }

        await item.save();
        if (garmentType !== undefined && garmentType !== priorGarmentType) void logActivity({ type: "Clothing Classification Corrected", userId, description: "Corrected an item's clothing classification.", metadata: { from: priorGarmentType, to: item.garmentType } });

        return res.status(200).json({
            message: "Wardrobe item updated successfully",
            item
        });

    } catch (error) {
        console.error("Update Wardrobe Error:", error);

        return res.status(500).json({
            message: "Failed to update wardrobe item",
            error: error.message
        });
    }
};

// 4. DELETE CLOTHING ITEM
export const deleteWardrobeItem = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        const item = await Wardrobe.findOne({
            _id: req.params.id,
            userId
        });

        if (!item) {
            return res.status(404).json({
                message: "Wardrobe item not found"
            });
        }

        if (item.imagePublicId) {
            await cloudinary.uploader.destroy(item.imagePublicId);
        }

        await item.deleteOne();
        void logActivity({ type: "Wardrobe Item Deletion", userId, description: "Deleted an item from their wardrobe." });

        return res.status(200).json({
            message: "Wardrobe item deleted successfully"
        });

    } catch (error) {
        console.error("Delete Wardrobe Error:", error);

        return res.status(500).json({
            message: "Failed to delete wardrobe item",
            error: error.message
        });
    }
};

// 5. CLASSIFY CLOTHING ITEM (ML only – no DB save)
export const classifyClothingItem = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({ message: "User authentication required" });
        }

        if (!req.file) {
            return res.status(400).json({ message: "Image file is required" });
        }

        const mlResult = await classifyByBuffer(
            req.file.buffer,
            req.file.originalname || "clothing.jpg"
        );

        return res.status(200).json({
            message: "Classification complete",
            classification: {
                predicted_class:   mlResult.predicted_class,
                wardrobe_category: mlResult.wardrobe_category,
                confidence:        mlResult.confidence,
                top_predictions:   mlResult.top_predictions,
                is_confident:      mlResult.is_confident,
            },
        });

    } catch (error) {
        console.error("Classify Error:", error);
        return res.status(500).json({
            message: "Classification failed",
            error: error.message,
        });
    }
};
