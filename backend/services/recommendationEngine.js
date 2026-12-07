const WEIGHTS = Object.freeze({
    style: 0.24,
    color: 0.20,
    category: 0.18,
    fit: 0.12,
    occasion: 0.16,
    comfort: 0.10
});
const RANK_WEIGHTS = Object.freeze({ style: 0.58, weather: 0.22, coordination: 0.20 });

const lower = (value) => String(value || "").trim().toLowerCase();
const words = (value) => lower(value).split(/[^a-z0-9]+/).filter(Boolean);
const hasAny = (value, terms) => terms.some((term) => lower(value).includes(term));
const clamp = (value) => Math.max(0, Math.min(100, Math.round(value)));
const idOf = (item) => String(item?._id ?? item?.id ?? "");
const occasionValues = (value) => (Array.isArray(value) ? value : String(value || "").split(","))
    .map((occasion) => String(occasion).trim()).filter(Boolean);

const COLOR_GROUPS = {
    "pastel colors": ["pastel", "pale pink", "lavender", "mint", "baby blue"],
    "neutral colors": ["black", "white", "cream", "ivory", "beige", "gray", "grey", "taupe", "brown", "navy"],
    "earthy tones": ["earth", "olive", "terracotta", "rust", "camel", "brown", "khaki", "sage"],
    "bright / vibrant colors": ["bright", "vibrant", "red", "orange", "yellow", "fuchsia", "hot pink", "cobalt"],
    "dark colors": ["black", "charcoal", "navy", "dark", "burgundy", "plum"],
    monochrome: ["black", "white", "gray", "grey", "monochrome"]
};

const colorMatchesGroup = (color, group) => {
    const c = lower(color);
    if (!c || !COLOR_GROUPS[lower(group)]) return false;
    return COLOR_GROUPS[lower(group)].some((term) => c.includes(term));
};

const matchesDislike = (item, dislike) => {
    const d = lower(dislike);
    if (!d || d === "no specific dislikes") return false;
    const text = `${item.color || ""} ${item.pattern || ""} ${item.name || ""}`.toLowerCase();
    if (d.includes("neon")) return hasAny(text, ["neon", "fluorescent"]);
    if (d.includes("bright")) return hasAny(item.color, ["bright", "vibrant", "neon", "fluorescent", "hot pink", "cobalt"]);
    if (d.includes("dark")) return hasAny(item.color, ["black", "charcoal", "navy", "dark", "burgundy", "plum"]);
    if (d.includes("floral")) return hasAny(text, ["floral", "flower", "botanical"]);
    if (d.includes("stripe") || d.includes("check")) return hasAny(text, ["stripe", "striped", "check", "checked", "plaid", "gingham"]);
    if (d.includes("bold pattern")) return hasAny(text, ["bold pattern", "animal print", "geometric", "graphic", "floral", "paisley"]);
    return false;
};

const forbidden = (items, profile) => {
    const dislikes = (profile?.dislikedColorsPatterns || []).filter((d) => lower(d) !== "no specific dislikes");
    return items.some((item) => dislikes.some((dislike) => matchesDislike(item, dislike)));
};

const preferredCategoryMatches = (item, preferences = []) => {
    const itemText = lower(`${item.garmentType || ""} ${item.name || ""} ${item.category || ""}`);
    const aliases = {
        "t-shirts": ["t-shirt", "tee"], shirts: ["shirt"], tops: ["top"], kurtis: ["kurti"], dresses: ["dress"],
        jeans: ["jean", "denim"], trousers: ["trouser", "pant"], skirts: ["skirt"], sarees: ["saree"],
        "salwar kameez": ["salwar", "kameez"]
    };
    return preferences.some((pref) => (aliases[lower(pref)] || [lower(pref)]).some((alias) => itemText.includes(alias)));
};

const scoreStyle = (items, profile, occasion) => {
    if (!profile) return { score: 0, reasons: ["Complete your Style Profile to get a personalized style match."] };
    let total = 0;
    let available = 0;
    const reasons = [];
    const add = (value, weight, reason) => { total += value * weight; available += weight; if (value >= 70 && reason) reasons.push(reason); };

    const styles = profile.preferredStyles || [];
    const taggedItems = items.filter((i) => Array.isArray(i.styleTags) && i.styleTags.length);
    if (styles.length && taggedItems.length) {
        const match = taggedItems.filter((i) => i.styleTags.some((tag) => styles.some((style) => lower(tag) === lower(style)))).length / taggedItems.length;
        add(match * 100, WEIGHTS.style, match > 0 ? "Matches a style you selected in your profile." : null);
    }
    const favorites = profile.favoriteColors || [];
    if (favorites.length) {
        const knownColors = items.filter((i) => i.color);
        if (knownColors.length) {
            const match = knownColors.filter((i) => favorites.some((f) => colorMatchesGroup(i.color, f))).length / knownColors.length;
            add(match * 100, WEIGHTS.color, match > 0 ? "Uses colors from your favorites." : null);
        }
    }
    const preferredItems = profile.preferredClothingItems || [];
    if (preferredItems.length) {
        const match = items.filter((i) => preferredCategoryMatches(i, preferredItems)).length / items.length;
        add(match * 100, WEIGHTS.category, match > 0 ? "Includes clothing categories you prefer." : null);
    }
    const preferredFits = profile.preferredFits || [];
    const fitItems = items.filter((i) => i.fit);
    if (preferredFits.length && fitItems.length) {
        const match = fitItems.filter((i) => preferredFits.some((f) => lower(i.fit) === lower(f))).length / fitItems.length;
        add(match * 100, WEIGHTS.fit, match > 0 ? "Aligns with your preferred fit." : null);
    }
    const targetOccasion = lower(occasion);
    const preferredOccasions = profile.preferredOccasions || [];
    if (targetOccasion && targetOccasion !== "all" && preferredOccasions.length) {
        const match = preferredOccasions.some((o) => lower(o) === targetOccasion || (targetOccasion === "casual" && lower(o) === "casual outing"));
        add(match ? 100 : 25, WEIGHTS.occasion, match ? "Fits an occasion you selected in your profile." : null);
    } else if (targetOccasion && targetOccasion !== "all") {
        const known = items.filter((i) => occasionValues(i.occasion).length);
        if (known.length) {
            const match = known.filter((i) => occasionValues(i.occasion).some((value) => lower(value) === targetOccasion)).length / known.length;
            add(match * 100, WEIGHTS.occasion, match > 0 ? `Matches your selected ${occasion} occasion.` : null);
        }
    }
    const comfortTagged = items.filter((i) => i.comfortType);
    if (profile.comfortableOutfitType && comfortTagged.length) {
        const match = comfortTagged.filter((i) => lower(i.comfortType) === lower(profile.comfortableOutfitType)).length / comfortTagged.length;
        add(match * 100, WEIGHTS.comfort, match > 0 ? "Fits your preferred comfort style." : null);
    }
    return { score: available ? clamp(total / available) : 0, reasons: [...new Set(reasons)] };
};

const getThermalBand = (weather) => {
    const t = Number(weather?.feelsLike ?? weather?.temperature);
    if (!Number.isFinite(t)) return "unknown";
    if (t >= 29) return "hot";
    if (t >= 22) return "warm";
    if (t >= 15) return "mild";
    if (t >= 8) return "cool";
    return "cold";
};

const rainy = (weather) => lower(weather?.conditionCategory).includes("rain") || lower(weather?.conditionCategory).includes("storm") ||
    hasAny(weather?.condition, ["rain", "drizzle", "shower", "storm", "thunder"]) || Number(weather?.rainProbability) >= 50 || Number(weather?.precipitation) > 0.3;

const scoreWeather = (items, weather) => {
    if (!weather || weather.unavailable || !Number.isFinite(Number(weather.temperature))) return { score: null, reasons: [] };
    const band = getThermalBand(weather);
    const rain = rainy(weather);
    const reasons = [];
    const itemScores = items.map((item) => {
        let score = 72;
        const season = lower(item.season);
        const name = lower(item.name);
        if (band === "hot") {
            if (season === "summer") score += 12;
            if (season === "winter") score -= 18;
            if (item.category === "Outerwear") score -= 20;
            if (item.breathable === true || hasAny(name, ["linen", "cotton", "lightweight", "sleeveless"])) score += 14;
        } else if (band === "cold") {
            if (season === "winter") score += 14;
            if (item.category === "Outerwear") score += 18;
            if (hasAny(name, ["wool", "fleece", "knit", "thermal", "coat", "cashmere", "sweater"])) score += 16;
            if (season === "summer" || hasAny(name, ["linen", "sleeveless", "shorts"])) score -= 14;
        } else if (band === "cool") {
            if (season === "winter" || season === "autumn") score += 9;
            if (item.category === "Outerwear") score += 13;
            if (hasAny(name, ["wool", "fleece", "knit", "thermal", "coat", "cashmere", "sweater"])) score += 8;
        }
        if (rain) {
            if (item.waterResistant === true || item.quickDry === true || hasAny(name, ["waterproof", "water-repellent", "water resistant", "quick-dry"])) score += 25;
            if (item.category === "Shoes" && hasAny(name, ["open toe", "sandal", "canvas", "flip flop"])) score -= 25;
            if (item.category === "Shoes" && hasAny(name, ["boot", "leather", "oxford"])) score += 15;
        }
        if (Number(weather.humidity) >= 70 && item.breathable === true) score += 5;
        if (Number(weather.windSpeed) >= 20 && item.category === "Outerwear") score += 5;
        return clamp(score);
    });
    if (rain && items.some((i) => i.waterResistant === true || i.quickDry === true || hasAny(i.name, ["waterproof", "water-repellent", "water resistant", "quick-dry"]))) reasons.push("Includes a piece marked as rain resistant or quick drying.");
    if (band === "hot" && items.some((i) => i.breathable === true)) reasons.push("Includes a piece marked breathable for warm weather.");
    if ((band === "cold" || band === "cool") && items.some((i) => i.category === "Outerwear")) reasons.push("Uses an outer layer for cooler conditions.");
    return { score: clamp(itemScores.reduce((sum, score) => sum + score, 0) / itemScores.length), reasons };
};

const scoreCoordination = (items) => {
    const knownColors = items.map((item) => lower(item.color)).filter(Boolean);
    let score = 78;
    if (knownColors.length > 1) {
        const neutrals = ["black", "white", "cream", "ivory", "beige", "gray", "grey", "taupe", "brown", "navy"];
        const allNeutral = knownColors.every((color) => neutrals.some((neutral) => color.includes(neutral)));
        const hasNeutral = knownColors.some((color) => neutrals.some((neutral) => color.includes(neutral)));
        const sameColor = knownColors.every((color) => color === knownColors[0]);
        score = sameColor ? 96 : allNeutral ? 92 : hasNeutral ? 88 : 76;
        if (!hasNeutral && !sameColor && knownColors.length > 1) {
            const groups = knownColors.map((color) => Object.keys(COLOR_GROUPS).find((group) => colorMatchesGroup(color, group)) || color);
            if (new Set(groups).size === 1) score += 8;
        }
    }

    const patterned = items.filter((item) => item.pattern && !hasAny(item.pattern, ["solid", "plain"]));
    if (patterned.length > 1) score -= Math.min(18, (patterned.length - 1) * 9);
    const taggedOccasions = items.map((item) => occasionValues(item.occasion).map(lower)).filter((values) => values.length);
    if (taggedOccasions.length > 1 && !taggedOccasions[0].some((occasion) => taggedOccasions.every((values) => values.includes(occasion)))) score -= 10;
    return clamp(score);
};

export const analyzeWardrobeGaps = (wardrobe = [], weather = null, profile = null) => {
    const suggestions = [];
    const text = wardrobe.map((item) => lower(`${item.garmentType || ""} ${item.name || ""} ${item.category || ""}`)).join(" ");
    const aliases = { "t-shirts": ["t-shirt", "tee"], shirts: ["shirt"], tops: ["top"], kurtis: ["kurti"], dresses: ["dress"], jeans: ["jean", "denim"], trousers: ["trouser", "pant"], skirts: ["skirt"], sarees: ["saree"], "salwar kameez": ["salwar", "kameez"] };
    for (const preference of (profile?.preferredClothingItems || []).slice(0, 2)) {
        const terms = aliases[lower(preference)] || [lower(preference)];
        if (!terms.some((term) => text.includes(term))) suggestions.push(`Whenever you're ready, a ${preference.toLowerCase()} could bring more of your preferred pieces into outfit options.`);
    }
    if (!weather || weather.unavailable || !Number.isFinite(Number(weather.temperature))) return suggestions;
    const isRain = rainy(weather);
    const band = getThermalBand(weather);
    if (isRain && !wardrobe.some((item) => item.waterResistant === true || item.quickDry === true)) {
        suggestions.push("A water-resistant or quick-drying piece could make rainy-day styling even easier.");
    }
    if (band === "hot" && !wardrobe.some((item) => item.breathable === true || hasAny(item.fabric, ["linen", "cotton"]))) {
        suggestions.push("A breathable, lightweight piece could add another comfortable option for warm days.");
    }
    if ((band === "cold" || band === "cool") && !wardrobe.some((item) => item.category === "Outerwear")) {
        suggestions.push("A versatile outer layer could open up more cozy combinations for cooler days.");
    }
    if (isRain && !wardrobe.some((item) => item.category === "Shoes" && (item.waterResistant === true || hasAny(item.name, ["boot", "waterproof"])))) {
        suggestions.push("Weather-resistant footwear could make wet-weather outings more comfortable.");
    }
    return suggestions;
};

const outfitKey = (items) => items.map(idOf).filter(Boolean).sort().join(":");

const feedbackAdjustment = (items, feedback = []) => {
    const ids = new Set(items.map(idOf));
    let adjustment = 0;
    for (const record of feedback) {
        const previousItems = (record.itemIds || []).filter((item) => item && typeof item === "object");
        const previous = (record.itemIds || []).map((item) => String(item?._id ?? item));
        if (!previous.length) continue;
        const overlap = previous.filter((id) => ids.has(id)).length / Math.max(ids.size, previous.length);
        if (overlap === 1 && previous.length === ids.size) adjustment += record.liked ? 8 : record.disliked ? -12 : 0;
        else if (overlap >= 0.5) adjustment += record.liked ? 2 : record.disliked ? -3 : 0;
        else if (record.disliked && previousItems.length) {
            // Compare metadata within the same garment category so a passed color/style
            // lowers similar combinations without blocking whole categories or styles.
            let matches = 0;
            let comparisons = 0;
            for (const candidate of items) {
                const similar = previousItems.filter((past) => lower(past.category) === lower(candidate.category));
                if (!similar.length) continue;
                const fields = ["garmentType", "color", "pattern", "fabric", "fit", "occasion", "season", "comfortType"];
                const tags = (candidate.styleTags || []).map(lower);
                for (const past of similar) {
                    for (const field of fields) {
                        if (!candidate[field] || !past[field]) continue;
                        comparisons++;
                        if (lower(candidate[field]) === lower(past[field])) matches++;
                    }
                    const pastTags = (past.styleTags || []).map(lower);
                    if (tags.length && pastTags.length) {
                        comparisons++;
                        if (tags.some((tag) => pastTags.includes(tag))) matches++;
                    }
                }
            }
            if (comparisons) adjustment -= Math.round(5 * matches / comparisons);
        }
    }
    return Math.max(-18, Math.min(12, adjustment));
};

const makeCandidates = (wardrobe) => {
    const newest = (category) => wardrobe.filter((i) => i.category === category).slice(0, 20);
    const tops = newest("Tops");
    const bottoms = newest("Bottoms");
    const dresses = newest("Dresses");
    const outerwear = newest("Outerwear");
    const shoes = newest("Shoes");
    const sarees = dresses.filter((item) => hasAny(item.garmentType || item.name, ["saree", "sari"]));
    const blouses = tops.filter((item) => hasAny(item.garmentType || item.name, ["blouse"]));
    const outfitTops = tops.filter((item) => !hasAny(item.garmentType || item.name, ["blouse"]));
    const outfitBottoms = bottoms.filter((item) => !hasAny(item.garmentType || item.name, ["petticoat"]));
    const candidates = [];
    const appendOptions = (base) => {
        candidates.push(base);
        for (const layer of outerwear) {
            candidates.push([...base, layer]);
            for (const shoe of shoes) candidates.push([...base, layer, shoe]);
        }
        for (const shoe of shoes) candidates.push([...base, shoe]);
    };
    for (const top of outfitTops) for (const bottom of outfitBottoms) appendOptions([top, bottom]);
    for (const dress of dresses) appendOptions([dress]);
    // A saree is a complete garment; offer an owned blouse alongside it when available.
    for (const saree of sarees) {
        for (const blouse of blouses) appendOptions([saree, blouse]);
    }
    // An owned standalone garment is still a useful option when there are not enough pieces to form a set.
    if (!candidates.length) wardrobe.forEach((item) => candidates.push([item]));
    const unique = new Map();
    for (const items of candidates) unique.set(outfitKey(items), items);
    return [...unique.values()];
};

export const synthesizeWeatherRecommendations = (wardrobeItems = [], styleProfile = null, weatherContext = null, occasionFilter = "All", feedback = []) => {
    const items = Array.isArray(wardrobeItems) ? wardrobeItems : [];
    if (!items.length) return [];
    const requested = lower(occasionFilter);
    const candidates = makeCandidates(items).filter((outfit) => !forbidden(outfit, styleProfile));
    const filtered = requested && requested !== "all"
        ? candidates.filter((outfit) => outfit.some((item) => {
            const occasions = occasionValues(item.occasion).map(lower);
            return !occasions.length || occasions.includes(requested) || (requested === "casual" && occasions.includes("casual outing"));
        }))
        : candidates;
    const usable = filtered.length ? filtered : candidates;
    const ranked = usable.map((outfit) => {
        const style = scoreStyle(outfit, styleProfile, requested);
        const weather = scoreWeather(outfit, weatherContext);
        const coordination = scoreCoordination(outfit);
        const adjustment = feedbackAdjustment(outfit, feedback);
        const rationale = [...style.reasons, ...weather.reasons];
        if (coordination >= 88 && outfit.length > 1) rationale.push("The known colors and patterns work well together.");
        if (adjustment > 0) rationale.push("A similar combination has worked well for you before.");
        const temp = Number(weatherContext?.temperature);
        const desc = Number.isFinite(temp) ? `Here's your best available outfit for ${Math.round(temp)}°C conditions.` : "Here's an outfit selected from your wardrobe.";
        return {
            id: `outfit-${outfitKey(outfit)}`,
            outfitKey: outfitKey(outfit),
            title: outfit.length === 1 ? "A piece from your wardrobe" : "Your personalized outfit",
            occasion: requested && requested !== "all" ? occasionFilter : (outfit.flatMap((i) => occasionValues(i.occasion))[0] || "Everyday"),
            styleMatch: style.score,
            weatherSuitability: weather.score,
            coordinationMatch: coordination,
            matchScore: style.score,
            weatherScore: weather.score,
            feedbackAdjustment: adjustment,
            explanation: rationale.length ? rationale.join(" ") : "Selected from pieces in your wardrobe using the preferences and item details available.",
            description: desc,
            weatherExplanation: Number.isFinite(temp) ? `Weather suitability reflects the available season and garment details for ${Math.round(temp)}°C${weatherContext?.condition ? `, ${weatherContext.condition.toLowerCase()}` : ""}.` : "Weather details are unavailable, so a weather percentage is not shown.",
            stylingNotes: "Explore a few new styling possibilities whenever you're ready.",
            items: outfit
        };
    });
    ranked.sort((a, b) => (b.styleMatch * RANK_WEIGHTS.style + (b.weatherSuitability ?? 50) * RANK_WEIGHTS.weather + b.coordinationMatch * RANK_WEIGHTS.coordination + b.feedbackAdjustment) - (a.styleMatch * RANK_WEIGHTS.style + (a.weatherSuitability ?? 50) * RANK_WEIGHTS.weather + a.coordinationMatch * RANK_WEIGHTS.coordination + a.feedbackAdjustment));
    return ranked.slice(0, 6);
};

export { RANK_WEIGHTS, WEIGHTS, outfitKey };
