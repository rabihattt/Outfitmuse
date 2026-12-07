import express from "express";
import multer from "multer";

const router = express.Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 8 * 1024 * 1024 },
});

router.post("/", (req, res, next) => {
    upload.single("image")(req, res, (error) => {
        if (error) {
            return res.status(400).json({ error: "Invalid image upload" });
        }
        next();
    });
}, async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: "Image is required" });
    }

    const form = new FormData();
    form.append(
        "file",
        new Blob([req.file.buffer], { type: req.file.mimetype }),
        req.file.originalname || "image"
    );

    // ML_API_URL is still used by the legacy classifier on port 5001.
    // Keep this MobileNet endpoint on its own URL and default it to FastAPI.
    const mlApiUrl = process.env.MOBILENET_API_URL || "http://127.0.0.1:8000";
    let mlResponse;
    try {
        mlResponse = await fetch(`${mlApiUrl}/predict`, {
            method: "POST",
            body: form,
        });
    } catch {
        return res.status(503).json({ error: "ML service is not running" });
    }

    if (!mlResponse.ok) {
        return res.status(502).json({ error: "ML service error" });
    }

    let result;
    try {
        result = await mlResponse.json();
    } catch {
        return res.status(502).json({ error: "ML service error" });
    }

    const predictions = result?.predictions;
    const top = predictions?.[0];
    if (!Array.isArray(predictions) || !top?.class || typeof top.confidence !== "number") {
        return res.status(502).json({ error: "ML service error" });
    }

    return res.json({
        category: top.class,
        confidence: top.confidence,
        predictions,
    });
});

export default router;
