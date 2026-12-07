import assert from "node:assert/strict";
import { analyzeWardrobeGaps, synthesizeWeatherRecommendations } from "./services/recommendationEngine.js";

const wardrobe = [
    { _id: "a", name: "Pastel Cotton Shirt", category: "Tops", color: "Pastel pink", pattern: "Solid", season: "Summer", styleTags: ["Minimalist"], fit: "Relaxed fit", occasion: "Office", breathable: true },
    { _id: "b", name: "Floral Shirt", category: "Tops", color: "Pastel blue", pattern: "Floral", season: "Summer", occasion: "Office" },
    { _id: "c", name: "Dark Winter Trousers", category: "Bottoms", color: "Charcoal", season: "Winter", occasion: "Office" },
    { _id: "d", name: "Water resistant coat", category: "Outerwear", color: "Beige", season: "Winter", occasion: "Office", waterResistant: true },
    { _id: "e", name: "Water resistant boots", category: "Shoes", color: "Black", season: "All Season", occasion: "Office", waterResistant: true }
];
const profile = {
    preferredStyles: ["Minimalist"], favoriteColors: ["Pastel colors"], dislikedColorsPatterns: ["Floral prints"],
    preferredClothingItems: ["Shirts"], preferredFits: ["Relaxed fit"], preferredOccasions: ["Office"]
};
const rain = { temperature: 17, feelsLike: 16, condition: "Rain", conditionCategory: "rainy", rainProbability: 85, precipitation: 2 };

const recommendations = synthesizeWeatherRecommendations(wardrobe, profile, rain, "Office");
assert.ok(recommendations.length > 0, "returns the best available owned outfit during rain");
const owned = new Set(wardrobe.map((item) => item._id));
for (const outfit of recommendations) {
    assert.ok(outfit.items.every((item) => owned.has(item._id)), "all displayed pieces belong to the supplied wardrobe");
    assert.ok(outfit.items.every((item) => item.pattern !== "Floral"), "filters explicit pattern dislikes before scoring");
    assert.ok(Number.isFinite(outfit.styleMatch), "returns a numeric style preference percentage");
    assert.ok(Number.isFinite(outfit.weatherSuitability), "returns an independent weather suitability percentage");
    assert.notEqual(outfit.styleMatch, undefined);
}
assert.equal(synthesizeWeatherRecommendations([], profile, rain).length, 0, "does not invent outfits for an empty wardrobe");
const noPreferredTop = synthesizeWeatherRecommendations(wardrobe.filter((item) => item.category !== "Tops"), profile, rain);
assert.ok(noPreferredTop.every((outfit) => !outfit.items.some((item) => item.category === "Tops")), "does not include a top that violates a hard dislike");
const unverifiedWardrobe = wardrobe.map(({ waterResistant, quickDry, ...item }) => item);
assert.ok(analyzeWardrobeGaps(unverifiedWardrobe, rain).some((suggestion) => suggestion.includes("quick-drying")), "offers a positive suggestion when no suitable rain gear is verified");

const liked = synthesizeWeatherRecommendations(wardrobe, profile, rain, "Office", [{ itemIds: ["a", "c", "d", "e"], liked: true }]);
assert.ok(liked.some((outfit) => outfit.feedbackAdjustment > 0), "uses outfit feedback to boost a similar combination");

const coldSet = [
    { _id: "cold-top", name: "Wool knit top", category: "Tops", season: "Winter" },
    { _id: "cold-bottom", name: "Flannel trousers", category: "Bottoms", season: "Winter" },
    { _id: "cold-layer", name: "Wool coat", category: "Outerwear", season: "Winter" }
];
const coldFit = synthesizeWeatherRecommendations(coldSet, null, { temperature: 4, feelsLike: 2 }, "All")[0];
const hotFit = synthesizeWeatherRecommendations(coldSet, null, { temperature: 34, feelsLike: 36 }, "All")[0];
assert.ok(coldFit.weatherSuitability > hotFit.weatherSuitability, "weather suitability responds to current temperature");

console.log("Recommendation engine checks passed.");
