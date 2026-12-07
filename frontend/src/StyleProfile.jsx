import { useState, useEffect } from "react";
import {
  Sparkles,
  Check,
  ArrowLeft,
  ArrowRight,
  Ruler,
  User,
  Palette,
  Scissors,
  HeartHandshake,
  Compass,
  Lightbulb,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const questions = [
  {
    field: "height",
    title: "What is your vertical height profile?",
    subtitle: "Select a bracket or enter your exact height.",
    type: "height",
    icon: Ruler,
    options: [
      "Below 5'0\"",
      "5'0\" – 5'2\"",
      "5'3\" – 5'5\"",
      "5'6\" – 5'8\"",
      "5'9\" – 5'11\"",
      "6'0\" or above",
    ],
  },
  {
    field: "bodyShape",
    title: "Which body silhouette best describes you?",
    subtitle: "Guides hemline balance and tailoring drape.",
    type: "single",
    icon: User,
    options: [
      "Hourglass",
      "Pear / Triangle",
      "Apple / Oval",
      "Rectangle",
      "Inverted Triangle",
      "Not sure",
    ],
  },
  {
    field: "preferredStyles",
    title: "Which fashion aesthetics resonate with you?",
    subtitle: "Choose every aesthetic you gravitate toward.",
    type: "multiple",
    icon: Sparkles,
    options: [
      "Casual",
      "Minimalist",
      "Elegant / Chic",
      "Streetwear",
      "Vintage",
      "Old Money",
      "Bohemian",
      "Traditional",
    ],
  },
  {
    field: "favoriteColors",
    title: "Which color palettes illuminate your wardrobe?",
    subtitle: "Select the tones you feel best wearing.",
    type: "multiple",
    icon: Palette,
    options: [
      "Pastel colors",
      "Neutral colors",
      "Earthy tones",
      "Bright / Vibrant colors",
      "Dark colors",
      "Monochrome",
    ],
  },
  {
    field: "dislikedColorsPatterns",
    title: "Are there colors or prints you prefer to avoid?",
    subtitle: "Excluded from your curated capsules.",
    type: "multiple",
    icon: Scissors,
    options: [
      "Neon colors",
      "Bright colors",
      "Dark colors",
      "Floral prints",
      "Stripes / Checks",
      "Bold patterns",
      "No specific dislikes",
    ],
  },
  {
    field: "preferredClothingItems",
    title: "Which staple garments define your day-to-day?",
    subtitle: "Your wardrobe foundation pieces.",
    type: "multiple",
    icon: Scissors,
    options: [
      "T-shirts",
      "Shirts",
      "Tops",
      "Kurtis",
      "Dresses",
      "Jeans",
      "Trousers",
      "Skirts",
      "Sarees",
      "Salwar Kameez",
    ],
  },
  {
    field: "preferredFits",
    title: "What garment silhouette fits do you prefer?",
    subtitle: "How garments should drape on your frame.",
    type: "multiple",
    icon: Scissors,
    options: [
      "Oversized",
      "Relaxed fit",
      "Regular fit",
      "Slim fit",
      "Body fit",
    ],
  },
  {
    field: "comfortableOutfitType",
    title: "Which aesthetic mood feels most authentically you?",
    subtitle: "Your signature daily energy.",
    type: "single",
    icon: HeartHandshake,
    options: [
      "Simple and comfortable",
      "Trendy and fashionable",
      "Elegant and sophisticated",
      "Bold and experimental",
      "Modest and traditional",
    ],
  },
  {
    field: "preferredOccasions",
    title: "Which occasions do you need curated looks for?",
    subtitle: "Prioritized in daily outfit ranking.",
    type: "multiple",
    icon: Compass,
    options: [
      "University",
      "Office",
      "Casual outing",
      "Party",
      "Wedding",
      "Formal events",
      "Travel",
    ],
  },
  {
    field: "fashionInspirations",
    title: "Where do you draw creative style inspiration?",
    subtitle: "Aligns moodboard references with your closet.",
    type: "multiple",
    icon: Lightbulb,
    options: [
      "Pinterest / Fashion moodboards",
      "Instagram fashion trends",
      "Celebrities / Influencers",
      "Movies / TV show characters",
      "Korean fashion / K-fashion",
      "Traditional cultural fashion",
      "Personal creativity",
      "Seasonal fashion trends",
    ],
  },
];

const initialAnswers = {
  height: "",
  bodyShape: "",
  preferredStyles: [],
  favoriteColors: [],
  dislikedColorsPatterns: [],
  preferredClothingItems: [],
  preferredFits: [],
  comfortableOutfitType: "",
  preferredOccasions: [],
  fashionInspirations: [],
};

const optionDescriptions = {
  bodyShape: {
    Hourglass: "Shoulders and hips are balanced, with a defined waist.",
    "Pear / Triangle": "Hips are wider than shoulders.",
    "Apple / Oval": "More fullness around the midsection.",
    Rectangle: "Shoulders, waist and hips have similar widths.",
    "Inverted Triangle": "Shoulders are wider than hips.",
    "Not sure": "I'm not sure about my body shape.",
  },
  preferredStyles: {
    Casual: "Comfortable everyday outfits.",
    Minimalist: "Simple, clean and uncluttered looks.",
    "Elegant / Chic": "Polished and sophisticated outfits.",
    Streetwear: "Relaxed urban and trendy outfits.",
    Vintage: "Fashion inspired by past decades.",
    "Old Money": "Timeless, refined and understated luxury.",
    Bohemian: "Free-spirited, artistic and flowy outfits.",
    Traditional: "Classic cultural and traditional clothing.",
  },
  favoriteColors: {
    "Pastel colors": "Soft pink, lavender, mint and baby blue.",
    "Neutral colors": "Beige, cream, white, grey and taupe.",
    "Earthy tones": "Olive, brown, rust and terracotta.",
    "Bright / Vibrant colors": "Vivid, saturated shades that stand out.",
    "Dark colors": "Black, navy, burgundy and charcoal.",
    Monochrome: "Different shades of one color.",
  },
  dislikedColorsPatterns: {
    "Neon colors": "Fluorescent lime, neon pink and other neon shades.",
    "Bright colors": "Vivid, saturated color samples.",
    "Dark colors": "Black, navy, burgundy and charcoal.",
    "Floral prints": "Floral fabric patterns.",
    "Stripes / Checks": "Striped and checked fabric patterns.",
    "Bold patterns": "Strong geometric or abstract patterns.",
    "No specific dislikes": "I'm open to any colors and prints.",
  },
};

const bodyShapeImages = {
  Hourglass: "/assets/bodyshape-hourglass.png",
  "Pear / Triangle": "/assets/bodyshape-pear.png",
  "Apple / Oval": "/assets/bodyshape-apple.png",
  Rectangle: "/assets/bodyshape-rectangle.png",
  "Inverted Triangle": "/assets/bodyshape-inverted-triangle.png",
};

const paletteSwatches = {
  "Pastel colors": ["#F4B8C5", "#C9B8E8", "#B8DDC7", "#B9D9F0", "#F5D8C7"],
  "Neutral colors": ["#E8D9C7", "#F5F0E7", "#FFFFFF", "#A9A6A1", "#B4A18D"],
  "Earthy tones": ["#78805A", "#6E4D38", "#B75D3E", "#C97950", "#D5B98B"],
  "Bright / Vibrant colors": ["#F23443", "#FF8A00", "#F5D500", "#12A875", "#3D58D6"],
  "Dark colors": ["#171719", "#182A48", "#64293A", "#44464A", "#594B50"],
  Monochrome: ["#F2F2F2", "#CFCFCF", "#A7A7A7", "#737373", "#303030"],
};

const printSwatches = {
  "Neon colors": ["#C8FF00", "#FF16B8", "#00F5E9", "#FF6A00"],
  "Bright colors": ["#F23838", "#FF9B00", "#F6DC00", "#20B978"],
  "Dark colors": ["#171719", "#182A48", "#64293A", "#44464A"],
  "Floral prints": ["#F8E7DD", "#E89B9C", "#668568", "#9B5473"],
  "Stripes / Checks": ["#FAF6EF", "#34546A", "#C75B52", "#E6C98D"],
  "Bold patterns": ["#E34635", "#F1CA35", "#305988", "#3D6B48"],
};

const aestheticImages = {
  Casual: "/assets/style-casual.webp",
  Minimalist: "/assets/style-minimalist.webp",
  "Elegant / Chic": "/assets/style-elegant-chic.webp",
  Streetwear: "/assets/style-streetwear.webp",
  Vintage: "/assets/style-vintage.webp",
  "Old Money": "/assets/style-old-money.webp",
  Bohemian: "/assets/style-bohemian.webp",
  Traditional: "/assets/style-traditional.webp",
};

function FashionPhoto({ option }) {
  return (
    <div className="style-visual style-visual-fashion">
      <img src={aestheticImages[option]} alt="" className="style-fashion-photo" loading="lazy" />
    </div>
  );
}

function BodySilhouette({ option }) {
  const image = bodyShapeImages[option];
  if (!image) {
    return (
      <div className="style-visual style-visual-body flex items-center justify-center" aria-hidden="true">
        <div className="style-unsure-mark">?</div>
      </div>
    );
  }
  return (
    <div className="style-visual style-visual-body" aria-hidden="true">
      <img src={image} alt="" className="style-body-photo" />
    </div>
  );
}

function PaletteVisual({ colors, pattern = false, neutral = false, patternType = "" }) {
  return (
    <div className={`style-visual ${pattern ? `style-visual-pattern style-pattern-${patternType}` : "style-visual-palette"}`} aria-hidden="true">
      {neutral ? (
        <div className="style-neutral-icon"><span /><span /><span /></div>
      ) : colors.map((color, index) => (
        <span
          key={`${color}-${index}`}
          className={`style-swatch ${pattern ? `style-swatch-${index}` : ""}`}
          style={{ "--swatch-color": color }}
        />
      ))}
    </div>
  );
}

function OptionVisual({ field, option }) {
  if (field === "bodyShape") return <BodySilhouette option={option} />;
  if (field === "preferredStyles") return <FashionPhoto option={option} />;
  if (field === "favoriteColors") return <PaletteVisual colors={paletteSwatches[option]} />;
  if (field === "dislikedColorsPatterns") {
    if (option === "No specific dislikes") return <PaletteVisual neutral />;
    const patternType = option.toLowerCase().replaceAll(" / ", "-").replaceAll(" ", "-");
    return <PaletteVisual colors={printSwatches[option]} pattern patternType={patternType} />;
  }
  return null;
}

export default function StyleProfile({ onComplete, onLogout, onBackToDashboard }) {
  const [answers, setAnswers] = useState(initialAnswers);
  const [currentStep, setCurrentStep] = useState(0);
  const [manualHeight, setManualHeight] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [existingProfileLoaded, setExistingProfileLoaded] = useState(false);

  useEffect(() => {
    const fetchExistingProfile = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) return;

      try {
        const response = await fetch(`${API_URL}/style-profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();
        if (response.ok && data.profile) {
          setAnswers({
            height: data.profile.height || "",
            bodyShape: data.profile.bodyShape || "",
            preferredStyles: data.profile.preferredStyles || [],
            favoriteColors: data.profile.favoriteColors || [],
            dislikedColorsPatterns: data.profile.dislikedColorsPatterns || [],
            preferredClothingItems: data.profile.preferredClothingItems || [],
            preferredFits: data.profile.preferredFits || [],
            comfortableOutfitType: data.profile.comfortableOutfitType || "",
            preferredOccasions: data.profile.preferredOccasions || [],
            fashionInspirations: data.profile.fashionInspirations || [],
          });
          setExistingProfileLoaded(true);
        }
      } catch {
        // Normal for first-time onboarding
      }
    };

    fetchExistingProfile();
  }, []);

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;
  const CurrentIcon = currentQuestion.icon || Sparkles;

  const handleSingleSelect = (field, value) => {
    setAnswers((prev) => ({
      ...prev,
      [field]: value,
    }));
    setError("");
  };

  const handleMultipleSelect = (field, value) => {
    setAnswers((prev) => {
      let updated;

      if (prev[field].includes(value)) {
        updated = prev[field].filter((item) => item !== value);
      } else if (
        field === "dislikedColorsPatterns" &&
        value === "No specific dislikes"
      ) {
        updated = ["No specific dislikes"];
      } else if (field === "dislikedColorsPatterns") {
        updated = [
          ...prev[field].filter((item) => item !== "No specific dislikes"),
          value,
        ];
      } else {
        updated = [...prev[field], value];
      }

      return {
        ...prev,
        [field]: updated,
      };
    });

    setError("");
  };

  const validateQuestion = () => {
    const value = answers[currentQuestion.field];

    if (Array.isArray(value) && value.length === 0) {
      setError("Please select at least one option to continue.");
      return false;
    }

    if (!Array.isArray(value) && !value.trim()) {
      setError("Please select or enter an answer.");
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateQuestion()) return;
    setError("");

    if (currentStep < questions.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    setError("");
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateQuestion()) return;

    const token = sessionStorage.getItem("token");
    if (!token) {
      setError("Your session has expired. Please sign in again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/style-profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(answers),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to record your style profile.");
      }

      if (onComplete) {
        onComplete(data.profile);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isSelected = (field, option) => {
    const value = answers[field];
    return Array.isArray(value) ? value.includes(option) : value === option;
  };

  return (
    <div className={`mx-auto ${currentStep >= 1 && currentStep <= 4 ? "max-w-5xl" : "max-w-3xl"} space-y-7 animate-fade-in`}>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#DADDE2]">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D98286]">
            <Sparkles className="h-3.5 w-3.5 text-[#D98286]" />
            Style Blueprint
          </span>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#2D2626] mt-1">
            {existingProfileLoaded ? "Your Aesthetic Profile" : "Define Your Style Persona"}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="btn-outline-ivory rounded-full px-4 py-2 text-xs"
            >
              ← Back to Atelier
            </button>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="rounded-full border border-[#DADDE2] bg-white px-4 py-2 text-xs font-semibold text-[#6E615F] transition hover:border-[#D98286] hover:text-[#2D2626]"
            >
              Sign out
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar & Step Dots */}
      <div className="rounded-2xl border border-[#DADDE2] bg-white/85 p-4 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-[#2D2626] tabular-nums">
            Step {currentStep + 1} of {questions.length}
          </span>
          <span className="text-[#D98286] tabular-nums">{Math.round(progress)}%</span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[#DADDE2]/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D98286] via-[#F3ACA6] to-[#F2C5C7] transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex gap-1.5 pt-1">
          {questions.map((q, idx) => (
            <button
              key={q.field}
              type="button"
              onClick={() => {
                if (idx < currentStep || existingProfileLoaded) {
                  setError("");
                  setCurrentStep(idx);
                }
              }}
              aria-label={`Step ${idx + 1}`}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                idx === currentStep
                  ? "bg-[#D98286] scale-y-125"
                  : idx < currentStep
                  ? "bg-[#F3ACA6]"
                  : "bg-[#DADDE2]"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Question Card */}
      <div
        key={currentQuestion.field}
        className="relative overflow-hidden rounded-3xl border border-[#DADDE2] bg-white p-6 sm:p-10 shadow-[0_20px_50px_-24px_rgba(45,38,38,0.18)] animate-fade-in"
      >
        <div className="absolute inset-x-0 top-0 h-1 gradient-pastel-rose" />
        <div className="mb-7 space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2C5C7]/60 text-[#D98286]">
              <CurrentIcon className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E615F]">
              Question {currentStep + 1}
            </span>
            {currentQuestion.type === "multiple" && (
              <span className="rounded-full bg-[#F8EFDA] border border-[#DADDE2] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#4E4240]">
                Multi-Select
              </span>
            )}
          </div>

          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold leading-snug text-[#2D2626]">
            {currentQuestion.title}
          </h2>

          <p className="text-xs text-[#6E615F]">{currentQuestion.subtitle}</p>
        </div>

        {/* Height Input */}
        {currentQuestion.type === "height" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((option) => {
                const active = answers.height === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setManualHeight("");
                      handleSingleSelect("height", option);
                    }}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-left text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
                      active
                        ? "border-[#D98286] bg-[#D98286] text-white shadow-[0_10px_24px_-12px_rgba(217,130,134,0.65)]"
                        : "border-[#DADDE2] bg-[#FCF9F2] text-[#2D2626] hover:border-[#F3ACA6] hover:bg-[#F8EFDA]/70"
                    }`}
                  >
                    <span>{option}</span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full ${
                        active ? "bg-[#F2C5C7] text-[#2D2626]" : "border border-[#DADDE2] bg-white"
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#DADDE2]">
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#6E615F]">
                Or enter exact height
              </label>
              <input
                type="text"
                value={manualHeight}
                onChange={(e) => {
                  setManualHeight(e.target.value);
                  handleSingleSelect("height", e.target.value);
                }}
                placeholder='e.g. 168 cm or 5&apos;6"'
                className="input-luxury h-11 w-full rounded-xl px-4 text-xs"
              />
            </div>
          </div>
        )}

        {/* Single & Multiple Selection */}
        {(currentQuestion.type === "single" || currentQuestion.type === "multiple") && (
          <div className={currentStep >= 1 && currentStep <= 4 ? `style-option-grid ${currentQuestion.field === "bodyShape" ? "style-body-grid" : ""}` : "grid grid-cols-1 sm:grid-cols-2 gap-3"}>
            {currentQuestion.options.map((option) => {
              const selected = isSelected(currentQuestion.field, option);
              const isVisualQuestion = currentStep >= 1 && currentStep <= 4;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    if (currentQuestion.type === "single") {
                      handleSingleSelect(currentQuestion.field, option);
                    } else {
                      handleMultipleSelect(currentQuestion.field, option);
                    }
                  }}
                  aria-pressed={selected}
                  className={isVisualQuestion
                    ? `style-option-card ${selected ? "is-selected" : ""} ${currentQuestion.field === "bodyShape" ? "is-body-option" : ""}`
                    : `flex items-center justify-between rounded-2xl border p-4 text-left text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
                      selected
                        ? "border-[#D98286] bg-[#D98286] text-white shadow-[0_10px_24px_-12px_rgba(217,130,134,0.65)]"
                        : "border-[#DADDE2] bg-[#FCF9F2] text-[#2D2626] hover:border-[#F3ACA6] hover:bg-[#F8EFDA]/70"
                    }`}
                >
                  {isVisualQuestion ? (
                    <>
                      <OptionVisual field={currentQuestion.field} option={option} />
                      <span className="style-option-copy">
                        <span className="style-option-heading">
                          <span className="style-option-title">{option}</span>
                          <span className={`style-option-check ${selected ? "is-checked" : ""}`}>
                            {selected && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                          </span>
                        </span>
                        <span className="style-option-description">
                          {optionDescriptions[currentQuestion.field]?.[option]}
                        </span>
                      </span>
                    </>
                  ) : (
                    <>
                      <span>{option}</span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center transition-colors ${
                          currentQuestion.type === "multiple" ? "rounded-md" : "rounded-full"
                        } ${
                          selected
                            ? "bg-[#F2C5C7] text-[#2D2626]"
                            : "border border-[#DADDE2] bg-white"
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-5 rounded-2xl border border-[#D98286] bg-[#F2C5C7]/45 p-3.5 text-xs font-semibold text-[#2D2626] animate-fade-in">
            {error}
          </div>
        )}

        {/* Controls */}
        <div className="mt-8 flex items-center justify-between gap-4 pt-6 border-t border-[#DADDE2]">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentStep === 0 || loading}
            className="btn-outline-ivory inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Previous</span>
          </button>

          {currentStep < questions.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="btn-primary group inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-xs"
            >
              <span>Continue</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-8 py-3 text-xs disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{loading ? "Saving..." : "Save Style Blueprint"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
