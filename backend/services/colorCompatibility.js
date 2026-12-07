const COLOR_HEX = {
    red: "#d93636", crimson: "#dc143c", scarlet: "#ff2400", coral: "#ff7f50", tomato: "#ff6347",
    orange: "#f28c28", amber: "#ffbf00", yellow: "#f2d43d", gold: "#d4af37", mustard: "#c9a227",
    green: "#388e3c", forest: "#228b22", emerald: "#50c878", teal: "#008b8b", mint: "#98d8b0",
    olive: "#808000", sage: "#9caf88", lime: "#9acd32", blue: "#2878b5", navy: "#172b4d",
    sky: "#87ceeb", aqua: "#40e0d0", cyan: "#00a6b2", turquoise: "#40e0d0", indigo: "#4b0082",
    purple: "#7b4b9a", lavender: "#b7a1d1", violet: "#8f00ff", magenta: "#c21878", pink: "#df8fa3",
    fuchsia: "#d946a6", burgundy: "#800020", maroon: "#800000", wine: "#722f37", mauve: "#b784a7",
    brown: "#805333", chocolate: "#7b4b2a", tan: "#c49a6c", camel: "#c19a6b", beige: "#d8c3a5",
    cream: "#f3ead7", ivory: "#fffff0", khaki: "#b6a878", black: "#171717", charcoal: "#42464b",
    gray: "#888888", silver: "#b8b8b8", white: "#fafafa",
};

const ALIASES = {
    grey: "gray", greyish: "gray", maroonred: "maroon", "wine red": "wine", "wine-red": "wine",
    navyblue: "navy", skyblue: "sky", babyblue: "sky",
    royalblue: "blue", powderblue: "sky", midnightblue: "navy", mintgreen: "mint", forestgreen: "forest",
    emeraldgreen: "emerald", olivegreen: "olive", sagegreen: "sage",
    offwhite: "ivory", "off-white": "ivory", "off white": "ivory", charcoalgray: "charcoal", charcoalgrey: "charcoal",
    lightgray: "silver", lightgrey: "silver", darkgray: "charcoal", darkgrey: "charcoal", hotpink: "fuchsia",
    rose: "pink", blush: "pink", burgandy: "burgundy", purpel: "purple", beije: "beige",
};

const cache = new Map();
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function normalizeName(value) {
    if (typeof value !== "string") return "";
    return value.trim().toLowerCase().replace(/[_]+/g, " ").replace(/\s+/g, " ")
        .replace(/^(dark|light|deep|pale|soft|bright|muted|dusty)(?=[a-z])/i, "$1 ");
}

function hexToHsl(hex) {
    const raw = hex.replace("#", "");
    const normalized = raw.length === 3 ? raw.split("").map((char) => char + char).join("") : raw;
    if (!/^[0-9a-f]{6}$/i.test(normalized)) return null;
    const [r, g, b] = normalized.match(/.{2}/g).map((part) => parseInt(part, 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const delta = max - min;
    let hue = 0;
    if (delta) {
        if (max === r) hue = ((g - b) / delta) % 6;
        else if (max === g) hue = (b - r) / delta + 2;
        else hue = (r - g) / delta + 4;
        hue *= 60;
        if (hue < 0) hue += 360;
    }
    const lightness = (max + min) / 2;
    const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
    return { hue, saturation: saturation * 100, lightness: lightness * 100 };
}

function resolveHex(name) {
    const compact = name.replace(/[\s-]+/g, "");
    if (/^#?[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(name)) return name.startsWith("#") ? name : `#${name}`;
    const aliased = ALIASES[name] || ALIASES[compact];
    if (aliased) return COLOR_HEX[aliased];
    if (COLOR_HEX[name]) return COLOR_HEX[name];
    if (COLOR_HEX[compact]) return COLOR_HEX[compact];

    const tokens = name.split(/[\s-]+/).filter(Boolean);
    const base = [...tokens].reverse().find((token) => COLOR_HEX[token] || ALIASES[token]);
    if (!base) return null;
    let hex = COLOR_HEX[ALIASES[base] || base];
    let hsl = hexToHsl(hex);
    const prefix = tokens.filter((token) => token !== base);
    if (prefix.some((word) => ["dark", "deep", "rich"].includes(word))) hsl.lightness *= 0.68;
    if (prefix.some((word) => ["light", "pale", "soft"].includes(word))) hsl.lightness = hsl.lightness * 0.65 + 35;
    if (prefix.some((word) => ["muted", "dusty"].includes(word))) hsl.saturation *= 0.55;
    if (prefix.includes("bright")) hsl.saturation = clamp(hsl.saturation * 1.2, 0, 100);
    return hslToHex(hsl);
}

function hslToHex({ hue, saturation, lightness }) {
    const s = saturation / 100, l = lightness / 100;
    const chroma = (1 - Math.abs(2 * l - 1)) * s;
    const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = l - chroma / 2;
    const section = Math.floor(hue / 60);
    const rgb = section === 0 ? [chroma, x, 0] : section === 1 ? [x, chroma, 0] : section === 2 ? [0, chroma, x] : section === 3 ? [0, x, chroma] : section === 4 ? [x, 0, chroma] : [chroma, 0, x];
    return `#${rgb.map((part) => Math.round((part + m) * 255).toString(16).padStart(2, "0")).join("")}`;
}

export function normalizeColor(value) {
    const name = normalizeName(value);
    if (!name) return null;
    if (cache.has(name)) return cache.get(name);
    const hex = resolveHex(name);
    const hsl = hex ? hexToHsl(hex) : null;
    if (!hsl) {
        cache.set(name, null);
        return null;
    }
    const neutral = hsl.saturation < 13 || ["black", "white", "gray", "silver", "charcoal", "beige", "cream", "ivory", "tan", "camel", "khaki"].some((key) => name.includes(key));
    const color = { name: value.trim(), normalized: name, hex, ...hsl, neutral, neutralType: neutral ? classifyNeutral(name, hsl) : null };
    cache.set(name, color);
    return color;
}

function classifyNeutral(name, hsl) {
    if (hsl.lightness < 18 || name.includes("black") || name.includes("charcoal")) return "dark";
    if (hsl.lightness > 88 || name.includes("white") || name.includes("cream") || name.includes("ivory")) return "light";
    if (name.includes("beige") || name.includes("tan") || name.includes("camel") || name.includes("khaki")) return "warm";
    return "gray";
}

export const COLOR_SCORE_WEIGHTS = Object.freeze({ hue: 0.42, saturation: 0.18, lightness: 0.18, neutral: 0.22 });
const distance = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
const gaussian = (value, center, spread) => Math.exp(-0.5 * ((value - center) / spread) ** 2);

function hueHarmony(a, b) {
    const gap = distance(a.hue, b.hue);
    const analogous = gaussian(gap, 28, 28);
    const complementary = gaussian(gap, 180, 30);
    const triadic = Math.max(gaussian(gap, 120, 23), gaussian(gap, 240, 23));
    const splitComplementary = Math.max(gaussian(gap, 150, 20), gaussian(gap, 210, 20));
    return Math.max(analogous, complementary, triadic * 0.94, splitComplementary * 0.9, gaussian(gap, 0, 16) * 0.82) * 100;
}

function saturationHarmony(a, b) {
    const difference = Math.abs(a.saturation - b.saturation);
    const bothVibrant = Math.min(a.saturation, b.saturation) > 70 ? 7 : 0;
    return clamp(100 - difference * 0.72 - bothVibrant, 0, 100);
}

function lightnessHarmony(a, b) {
    const difference = Math.abs(a.lightness - b.lightness);
    const contrast = difference >= 28 && difference <= 68 ? 18 : difference < 12 ? -12 : 0;
    return clamp(100 - difference * 0.7 + contrast, 0, 100);
}

function neutralCompatibility(a, b) {
    if (!a.neutral && !b.neutral) return 65;
    if (a.neutral && b.neutral) {
        if (a.neutralType === b.neutralType) return a.neutralType === "gray" ? 82 : 70;
        return 96;
    }
    const neutral = a.neutral ? a : b;
    const color = a.neutral ? b : a;
    if (neutral.neutralType === "dark" || neutral.neutralType === "light") return 94;
    if (neutral.neutralType === "gray") return clamp(88 - Math.abs(color.lightness - neutral.lightness) * 0.22 + (color.saturation < 30 ? 4 : 0), 60, 94);
    const warmHueDistance = distance(color.hue, 30);
    return clamp(83 - Math.max(0, warmHueDistance - 50) * 0.22 + (color.saturation < 45 ? 5 : 0), 55, 91);
}

export function scoreColorPair(firstValue, secondValue, weights = COLOR_SCORE_WEIGHTS) {
    const first = normalizeColor(firstValue);
    const second = normalizeColor(secondValue);
    if (!first || !second) {
        return { score: 46, category: "Low Compatibility", colorMatchAvailable: false, message: "A color is missing or not recognized, so this pair is shown with a conservative score." };
    }
    const hue = first.neutral && second.neutral ? 78 : first.neutral || second.neutral ? 90 : hueHarmony(first, second);
    const saturation = first.neutral || second.neutral ? 88 : saturationHarmony(first, second);
    const lightness = lightnessHarmony(first, second);
    const neutral = neutralCompatibility(first, second);
    const totalWeight = weights.hue + weights.saturation + weights.lightness + weights.neutral;
    const score = Math.round(clamp((hue * weights.hue + saturation * weights.saturation + lightness * weights.lightness + neutral * weights.neutral) / totalWeight, 0, 100));
    const category = score >= 85 ? "Excellent Match" : score >= 70 ? "Good Match" : score >= 55 ? "Moderate Match" : "Low Compatibility";
    return { score, category, colorMatchAvailable: true, harmony: { hue: Math.round(hue), saturation: Math.round(saturation), contrast: Math.round(lightness), neutral: Math.round(neutral) } };
}
