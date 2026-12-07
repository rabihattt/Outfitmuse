import Wardrobe from "../models/wardrobe.js";
import StyleProfile from "../models/StyleProfile.js";
import User from "../models/user.js";
import mongoose from "mongoose";
import RecommendationFeedback from "../models/RecommendationFeedback.js";
import { getWeatherByCoordinates, getWeatherByCity } from "../services/weatherService.js";
import { analyzeWardrobeGaps, outfitKey, synthesizeWeatherRecommendations } from "../services/recommendationEngine.js";
import { logActivity } from "../services/adminActivity.js";

/**
 * GET or POST /api/recommendations
 * Synthesizes intelligent geo-contextual outfit recommendations
 */
export const getRecommendations = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        // Extract parameters from query or body
        const lat = req.query.lat || req.body?.lat;
        const lon = req.query.lon || req.body?.lon;
        const city = req.query.city || req.body?.city;
        const locationInfo = { name: req.query.name || req.body?.name, country: req.query.country || req.body?.country, admin1: req.query.state || req.body?.state };
        const occasion = req.query.occasion || req.body?.occasion || "All";
        let weatherContext = req.body?.weather || null;

        // 1. Fetch user wardrobe items
        const wardrobeItems = await Wardrobe.find({ userId }).sort({ createdAt: -1 });

        // 2. Fetch user style profile
        const styleProfile = await StyleProfile.findOne({ userId });

        // 3. Resolve weather context if not already supplied
        if (!weatherContext) {
            try {
                if (lat !== undefined && lon !== undefined && lat !== "" && lon !== "") {
                    const result = await getWeatherByCoordinates(lat, lon, locationInfo.name ? locationInfo : null);
                    weatherContext = { ...result.weather, location: result.location };
                } else if (city && city.trim()) {
                    const result = await getWeatherByCity(city.trim());
                    weatherContext = { ...result.weather, location: result.location };
                } else {
                    // Check user's preferred location
                    const user = await User.findById(userId).select("preferredLocation");
                    if (user?.preferredLocation?.lat && user?.preferredLocation?.lon) {
                        const result = await getWeatherByCoordinates(
                            user.preferredLocation.lat,
                            user.preferredLocation.lon,
                            user.preferredLocation
                        );
                        weatherContext = { ...result.weather, location: result.location };
                    } else if (user?.preferredLocation?.name) {
                        const result = await getWeatherByCity(user.preferredLocation.name);
                        weatherContext = { ...result.weather, location: result.location };
                    }
                }
            } catch (weatherErr) {
                console.warn("Live weather retrieval failed in recommendations, applying resilient fallback context:", weatherErr.message);
                // Resilient fallback context ensuring recommendations never break
                weatherContext = { isFallback: true, unavailable: true, location: { name: city || "Current Location", country: "" } };
            }
        }

        // 4. Synthesize weather-aware recommendation capsules
        const feedback = await RecommendationFeedback.find({ userId }).populate("itemIds");
        const allFeedback = await RecommendationFeedback.find({ userId }).populate("itemIds");
        const capsules = synthesizeWeatherRecommendations(
            wardrobeItems,
            styleProfile,
            weatherContext,
            occasion,
            feedback
        );
        void logActivity({ type: "Outfit Recommendation Generated", userId, description: "Generated outfit recommendations.", metadata: { count: capsules.length } });

        return res.status(200).json({
            success: true,
            weather: weatherContext,
            capsules,
            wardrobeCount: wardrobeItems.length,
            occasion,
            gapSuggestions: analyzeWardrobeGaps(wardrobeItems, weatherContext, styleProfile),
            profileComplete: Boolean(styleProfile),
            feedback: allFeedback.map(({ outfitKey: key, itemIds, liked, disliked, saved }) => ({ outfitKey: key, itemIds: itemIds.filter(Boolean), liked, disliked, saved })),
            savedOutfits: allFeedback.filter((record) => record.saved).map(({ outfitKey: key, itemIds }) => ({ outfitKey: key, items: itemIds.filter(Boolean) })).filter((outfit) => outfit.items.length > 0)
        });

    } catch (error) {
        console.error("Recommendations Controller Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to generate outfit recommendations",
            error: error.message
        });
    }
};

export const saveRecommendationFeedback = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { itemIds, action, value } = req.body || {};
        const allowedActions = ["liked", "disliked", "saved"];
        if (!Array.isArray(itemIds) || !itemIds.length || itemIds.length > 6 || !allowedActions.includes(action)) {
            return res.status(400).json({ success: false, message: "A valid outfit and feedback action are required." });
        }
        const uniqueIds = [...new Set(itemIds.map(String))];
        if (uniqueIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
            return res.status(400).json({ success: false, message: "The outfit contains an invalid item reference." });
        }
        const ownedItems = await Wardrobe.find({ userId, _id: { $in: uniqueIds } }).select("_id");
        if (ownedItems.length !== uniqueIds.length) {
            return res.status(404).json({ success: false, message: "One or more outfit pieces are no longer available." });
        }
        const key = outfitKey(ownedItems);
        const shouldSet = value !== false;
        const update = {
            itemIds: uniqueIds,
            liked: action === "liked" ? shouldSet : undefined,
            disliked: action === "disliked" ? shouldSet : undefined,
            saved: action === "saved" ? shouldSet : undefined
        };
        if (action === "liked" && shouldSet) update.disliked = false;
        if (action === "disliked" && shouldSet) update.liked = false;
        const cleanUpdate = Object.fromEntries(Object.entries(update).filter(([, v]) => v !== undefined));
        const feedback = await RecommendationFeedback.findOneAndUpdate(
            { userId, outfitKey: key },
            { $set: cleanUpdate, $setOnInsert: { userId, outfitKey: key } },
            { new: true, upsert: true, runValidators: true }
        );
        if (shouldSet) void logActivity({ type: action === "liked" ? "Recommendation Liked" : action === "disliked" ? "Recommendation Disliked" : "Recommendation Saved", userId, description: `Recorded recommendation feedback: ${action}.` });
        return res.json({ success: true, feedback: { outfitKey: key, liked: feedback.liked, disliked: feedback.disliked, saved: feedback.saved } });
    } catch (error) {
        console.error("Recommendation Feedback Error:", error);
        return res.status(500).json({ success: false, message: "Could not save recommendation feedback." });
    }
};
