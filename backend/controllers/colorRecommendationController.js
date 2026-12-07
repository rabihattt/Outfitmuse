import Wardrobe from "../models/wardrobe.js";
import { scoreColorPair } from "../services/colorCompatibility.js";

export const getColorRecommendations = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) return res.status(401).json({ success: false, message: "Authentication required" });

        const items = await Wardrobe.find({ userId, category: { $in: ["Tops", "Bottoms"] } })
            .select("name category color imageUrl")
            .lean();
        const tops = items.filter((item) => item.category === "Tops");
        const bottoms = items.filter((item) => item.category === "Bottoms");
        if (!tops.length || !bottoms.length) {
            return res.status(200).json({
                success: true,
                message: !tops.length && !bottoms.length
                    ? "Add at least one top and one bottom to see color matched outfits."
                    : !tops.length ? "Add a top to pair with your bottoms." : "Add a bottom to pair with your tops.",
                recommendations: [],
                wardrobeCounts: { tops: tops.length, bottoms: bottoms.length },
            });
        }

        const recommendations = [];
        for (const top of tops) {
            for (const bottom of bottoms) {
                if (String(top._id) === String(bottom._id)) continue;
                const match = scoreColorPair(top.color, bottom.color);
                recommendations.push({
                    top: { id: top._id, name: top.name, color: top.color || "Unspecified", imageUrl: top.imageUrl },
                    bottom: { id: bottom._id, name: bottom.name, color: bottom.color || "Unspecified", imageUrl: bottom.imageUrl },
                    ...match,
                });
            }
        }
        recommendations.sort((a, b) => b.score - a.score || a.top.name.localeCompare(b.top.name) || a.bottom.name.localeCompare(b.bottom.name));
        return res.status(200).json({
            success: true,
            message: recommendations.length ? "Color matched outfits generated from your wardrobe." : "No top and bottom combinations are available yet.",
            recommendations,
            wardrobeCounts: { tops: tops.length, bottoms: bottoms.length },
        });
    } catch (error) {
        console.error("Color Recommendations Error:", error);
        return res.status(500).json({ success: false, message: "Failed to generate color recommendations" });
    }
};
