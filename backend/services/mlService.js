/**
 * OutfitMuse – ML Classification Service
 * Calls the Python Flask ML API to classify clothing images.
 */

import fetch from "node-fetch";
import FormData from "form-data";

const ML_API_URL = process.env.ML_API_URL || "http://localhost:5001";

/**
 * Classify a clothing image by its public URL (e.g. Cloudinary URL).
 * @param {string} imageUrl - Public image URL
 * @returns {Promise<Object>} Classification result
 */
export const classifyByUrl = async (imageUrl) => {
    try {
        const response = await fetch(`${ML_API_URL}/predict`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image_url: imageUrl }),
            timeout: 15000,
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || `ML API error: ${response.status}`);
        }

        return await response.json();

    } catch (error) {
        console.error("ML classifyByUrl error:", error.message);
        // Return a safe fallback so the app never crashes
        return {
            predicted_class:   "Unknown",
            wardrobe_category: "Accessories",
            confidence:        0,
            top_predictions:   [],
            is_confident:      false,
            ml_error:          error.message,
        };
    }
};

/**
 * Classify a clothing image from a raw Buffer (before Cloudinary upload).
 * @param {Buffer} buffer - Image buffer
 * @param {string} filename - Original file name
 * @returns {Promise<Object>} Classification result
 */
export const classifyByBuffer = async (buffer, filename = "image.jpg") => {
    try {
        const form = new FormData();
        form.append("image", buffer, { filename });

        const response = await fetch(`${ML_API_URL}/predict-upload`, {
            method: "POST",
            body: form,
            headers: form.getHeaders(),
            timeout: 15000,
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.error || `ML API error: ${response.status}`);
        }

        return await response.json();

    } catch (error) {
        console.error("ML classifyByBuffer error:", error.message);
        return {
            predicted_class:   "Unknown",
            wardrobe_category: "Accessories",
            confidence:        0,
            top_predictions:   [],
            is_confident:      false,
            ml_error:          error.message,
        };
    }
};

/**
 * Check if the ML service is reachable.
 * @returns {Promise<boolean>}
 */
export const isMLServiceHealthy = async () => {
    try {
        const res = await fetch(`${ML_API_URL}/health`, { timeout: 5000 });
        return res.ok;
    } catch {
        return false;
    }
};
