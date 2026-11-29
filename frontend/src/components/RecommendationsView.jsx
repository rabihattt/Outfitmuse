import { useState, useEffect } from "react";
import {
  Sparkles,
  Shirt,
  RefreshCw,
  Bookmark,
  ThumbsUp,
  ThumbsDown,
  SlidersHorizontal,
  Layers,
  MapPin,
  CloudSun,
  Sun,
  CloudRain,
  CloudLightning,
  Snowflake,
  Wind,
  Droplets,
  Umbrella,
  CloudFog,
  Check,
} from "lucide-react";
import LocationModal from "./LocationModal";

const API_URL = "http://localhost:5000/api";

const WeatherConditionIcon = ({ iconName, condition = "", className = "" }) => {
  const cond = condition.toLowerCase();
  if (cond.includes("thunder") || cond.includes("storm") || iconName === "cloud-lightning") {
    return <CloudLightning className={className} />;
  }
  if (cond.includes("snow") || cond.includes("flurry") || cond.includes("ice") || iconName === "snowflake") {
    return <Snowflake className={className} />;
  }
  if (cond.includes("rain") || cond.includes("drizzle") || cond.includes("shower") || iconName === "cloud-rain" || iconName === "cloud-drizzle") {
    return <CloudRain className={className} />;
  }
  if (cond.includes("fog") || cond.includes("mist") || cond.includes("haze") || iconName === "cloud-fog") {
    return <CloudFog className={className} />;
  }
  if (cond.includes("wind") || cond.includes("breeze") || iconName === "wind") {
    return <Wind className={className} />;
  }
  if (cond.includes("cloud") || cond.includes("overcast") || iconName === "cloud" || iconName === "cloud-sun") {
    return <CloudSun className={className} />;
  }
  return <Sun className={className} />;
};

export default function RecommendationsView({
  onOpenWardrobe,
  onOpenStyleProfile,
  weatherData: initialWeatherData,
  currentLocation: initialLocation,
  onSelectLocation: parentSelectLocation,
}) {
  const [wardrobe, setWardrobe] = useState([]);
  const [profile, setProfile] = useState(null);
  const [capsules, setCapsules] = useState([]);
  const [weather, setWeather] = useState(initialWeatherData?.weather || initialWeatherData || null);
  const [location, setLocation] = useState(initialLocation || initialWeatherData?.location || { name: "Paris", country: "France" });
  const [loading, setLoading] = useState(true);
  const [curating, setCurating] = useState(false);
  const [selectedOccasion, setSelectedOccasion] = useState("All");
  const [savedLooks, setSavedLooks] = useState({});
  const [lookFeedback, setLookFeedback] = useState({});
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (initialWeatherData) {
      setWeather(initialWeatherData.weather || initialWeatherData);
      if (initialWeatherData.location) {
        setLocation(initialWeatherData.location);
      }
    }
  }, [initialWeatherData]);

  useEffect(() => {
    if (initialLocation) {
      setLocation(initialLocation);
    }
  }, [initialLocation]);

  const fetchRecommendations = async (customLoc = null) => {
    const token = sessionStorage.getItem("token");
    if (!token) return;

    try {
      setLoading(true);

      const activeLoc = customLoc || location;
      const params = new URLSearchParams();
      if (activeLoc?.lat !== undefined && activeLoc?.lon !== undefined) {
        params.append("lat", activeLoc.lat);
        params.append("lon", activeLoc.lon);
      } else if (activeLoc?.name) {
        params.append("city", activeLoc.name);
      }
      if (selectedOccasion) {
        params.append("occasion", selectedOccasion);
      }

      const recRes = await fetch(`${API_URL}/recommendations?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (recRes.ok) {
        const recData = await recRes.json();
        if (recData.capsules) {
          setCapsules(recData.capsules);
        }
        if (recData.weather) {
          setWeather(recData.weather);
          if (recData.weather.location) {
            setLocation(recData.weather.location);
          }
        }
      } else {
        await fallbackDirectFetch(token);
      }

      const wardrobeRes = await fetch(`${API_URL}/wardrobe`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (wardrobeRes.ok) {
        const wData = await wardrobeRes.json();
        setWardrobe(wData.items || []);
      }

      const profileRes = await fetch(`${API_URL}/style-profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (profileRes.ok) {
        const pData = await profileRes.json();
        setProfile(pData.profile || null);
      }
    } catch (err) {
      console.warn("Backend recommendations API fetch failed, executing client synthesis:", err);
      const token = sessionStorage.getItem("token");
      if (token) {
        await fallbackDirectFetch(token);
      }
    } finally {
      setLoading(false);
    }
  };

  const fallbackDirectFetch = async (token) => {
    try {
      const [wRes, pRes] = await Promise.all([
        fetch(`${API_URL}/wardrobe`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_URL}/style-profile`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const wData = wRes.ok ? await wRes.json() : { items: [] };
      const pData = pRes.ok ? await pRes.json() : { profile: null };

      setWardrobe(wData.items || []);
      setProfile(pData.profile || null);
      generateClientCapsules(wData.items || [], pData.profile, weather);
    } catch (e) {
      console.error("Fallback synthesis error:", e);
    }
  };

  const generateClientCapsules = (items, userProfile, weatherContext) => {
    const tops = items.filter((i) => i.category === "Tops");
    const bottoms = items.filter((i) => i.category === "Bottoms");
    const dresses = items.filter((i) => i.category === "Dresses");
    const outerwear = items.filter((i) => i.category === "Outerwear");
    const shoes = items.filter((i) => i.category === "Shoes");

    const temp = weatherContext ? Math.round(weatherContext.temperature) : 21;
    const cond = weatherContext?.condition || "Clear";
    const isRain =
      weatherContext?.conditionCategory === "rainy" ||
      (weatherContext?.condition || "").toLowerCase().includes("rain");

    const clientCapsules = [];

    if (tops.length > 0 && bottoms.length > 0) {
      const top = tops[0];
      const btm = bottoms[0];
      const ow = (temp < 18 || isRain) && outerwear.length > 0 ? outerwear[0] : null;
      const sh = shoes.length > 0 ? shoes[0] : null;

      const capsuleItems = [top, btm, ...(ow ? [ow] : []), ...(sh ? [sh] : [])];
      let weatherExplanation = `Balanced for ${temp}°C ${cond.toLowerCase()} in ${location?.name || "your city"}.`;
      if (isRain) {
        weatherExplanation = `Curated for rainy weather (${temp}°C) with protective layering.`;
      } else if (temp >= 26) {
        weatherExplanation = `Lightweight silhouette optimized for ${temp}°C breathability.`;
      } else if (temp <= 16) {
        weatherExplanation = `Layered warmth calibrated for cool ${temp}°C air.`;
      }

      clientCapsules.push({
        id: "cap-client-1",
        title: isRain
          ? "Weather-Shielded Urban Silhouette"
          : temp >= 26
          ? "Breathable High-Summer Pairing"
          : "The Editorial Minimalist Look",
        occasion: top.occasion || "Casual",
        matchScore: 97,
        weatherSuitability: `${temp}°C ${cond}`,
        weatherBadges: isRain
          ? ["Rain Appropriate", "Moisture Shield"]
          : temp >= 26
          ? ["Breathable", "Lightweight"]
          : ["Thermal Layering", "Brisk Ready"],
        weatherExplanation,
        description: `Clean proportions engineered for ${temp}°C comfort.`,
        stylingNotes: ow
          ? "Drape the outer layer loosely over your shoulders."
          : "French tuck the top to define the waistline.",
        items: capsuleItems,
      });
    }

    if (dresses.length > 0) {
      const dr = dresses[0];
      const ow = outerwear.length > 0 ? outerwear[0] : null;
      clientCapsules.push({
        id: "cap-client-2",
        title: "Monochrome Haute Elegance",
        occasion: "Office",
        matchScore: 95,
        weatherSuitability: `${temp}°C Ready`,
        weatherBadges: ["Single Silhouette", "Fluid Drape"],
        weatherExplanation: `Selected for ${temp}°C conditions with fluid daytime poise.`,
        description: "Single-silhouette flow suited for work or gallery evenings.",
        stylingNotes: "Pair with a structured blazer over the shoulders.",
        items: [dr, ...(ow ? [ow] : [])],
      });
    } else if (tops.length > 1 && bottoms.length > 0) {
      clientCapsules.push({
        id: "cap-client-2",
        title: "Urban Contemporary Silhouette",
        occasion: "Office",
        matchScore: 93,
        weatherSuitability: `${temp}°C Ready`,
        weatherBadges: ["Day-to-Evening", "Versatile"],
        weatherExplanation: `Structured for ${temp}°C ambient conditions.`,
        description: "Modern proportions built for day-to-evening transition.",
        stylingNotes: "Roll cuffs slightly and keep footwear understated.",
        items: [tops[1], bottoms[bottoms.length > 1 ? 1 : 0]],
      });
    }

    if (clientCapsules.length === 0) {
      clientCapsules.push(
        {
          id: "preview-1",
          title: "Quiet Luxury Linen & Tailored Trousers",
          occasion: "Casual",
          matchScore: 96,
          isPreview: true,
          weatherSuitability: `${temp}°C ${cond}`,
          weatherBadges: ["Breathable", "Lightweight"],
          weatherExplanation: `Lightweight combination suited to ${temp}°C in ${location?.name || "your city"}.`,
          description: "Relaxed proportions in warm ivory and soft beige.",
          stylingNotes: "Effortless daytime poise with clean neutral lines.",
          itemsPlaceholder: [
            { name: "Cream Cashmere Top", category: "Tops", color: "Cream" },
            { name: "Wide-Leg Trousers", category: "Bottoms", color: "Beige" },
          ],
        },
        {
          id: "preview-2",
          title: "Architectural Trench & Clean Base",
          occasion: "Office",
          matchScore: 94,
          isPreview: true,
          weatherSuitability: `${temp}°C Layering`,
          weatherBadges: ["Layered", "Versatile"],
          weatherExplanation: isRain
            ? `Rain-ready layering calibrated for ${temp}°C.`
            : `Transitional layering suited to ${temp}°C.`,
          description: "Elevated outerwear structured for weather shifts.",
          stylingNotes: "Fasten middle button to elongate the vertical line.",
          itemsPlaceholder: [
            { name: "Double-Breasted Trench", category: "Outerwear", color: "Mauve" },
            { name: "Tailored Pant", category: "Bottoms", color: "Charcoal" },
          ],
        }
      );
    }

    setCapsules(clientCapsules);
  };

  useEffect(() => {
    fetchRecommendations();
  }, [selectedOccasion]);

  const handleRefreshLooks = () => {
    setCurating(true);
    fetchRecommendations().finally(() => {
      setTimeout(() => setCurating(false), 500);
    });
  };

  const handleLocationPicked = (newLoc) => {
    setLocation(newLoc);
    if (parentSelectLocation) {
      parentSelectLocation(newLoc);
    }
    fetchRecommendations(newLoc);
  };

  const toggleSaveLook = (id) => {
    setSavedLooks((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const setFeedback = (id, vote) => {
    setLookFeedback((prev) => ({
      ...prev,
      [id]: prev[id] === vote ? null : vote,
    }));
  };

  const filteredCapsules =
    selectedOccasion === "All"
      ? capsules
      : capsules.filter((c) => c.occasion?.toLowerCase() === selectedOccasion.toLowerCase());

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#E8DED3] border-t-[#242323]" />
        <p className="mt-4 font-serif-editorial text-xl text-[#242323]">
          Curating weather-matched outfits...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Compact Atmospheric Context Strip */}
      <section className="rounded-3xl border border-[#E5DBD0] bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#F6ECEC] text-[#C98F91]">
              <WeatherConditionIcon
                iconName={weather?.icon}
                condition={weather?.condition}
                className="h-7 w-7"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#242323]">
                  <MapPin className="h-3.5 w-3.5 text-[#C98F91]" />
                  {location?.displayName || location?.name || "Paris"}
                </span>
                <span className="rounded-full bg-[#EFF2EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#6C765E]">
                  {weather?.condition || "Live"}
                </span>
              </div>

              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="font-serif-editorial text-3xl font-semibold text-[#242323]">
                  {weather ? `${Math.round(weather.temperature)}°C` : "21°C"}
                </span>
                <span className="text-xs text-[#6B6562]">
                  Feels {weather ? `${Math.round(weather.feelsLike ?? weather.temperature)}°C` : "21°C"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-full border border-[#E5DBD0] bg-[#FDFBF8] px-4 py-2 text-xs text-[#6B6562]">
              <span className="inline-flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5 text-[#A5AD98]" />
                <strong className="text-[#242323]">{weather?.humidity ?? 55}%</strong>
              </span>
              <span className="text-[#D6C8B9]">•</span>
              <span className="inline-flex items-center gap-1">
                <Wind className="h-3.5 w-3.5 text-[#A5AD98]" />
                <strong className="text-[#242323]">{weather?.windSpeed ?? 12} km/h</strong>
              </span>
              <span className="text-[#D6C8B9]">•</span>
              <span className="inline-flex items-center gap-1">
                <Umbrella className="h-3.5 w-3.5 text-[#A5AD98]" />
                <strong className="text-[#242323]">{weather?.rainProbability ?? 10}%</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6C8B9] bg-white px-4 py-2 text-xs font-semibold text-[#242323] transition hover:border-[#C98F91] hover:bg-[#F2ECE4]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#C98F91]" />
              <span>Change City</span>
            </button>
          </div>
        </div>
      </section>

      {/* AI Styling Header & Occasion Filter */}
      <section className="rounded-3xl border border-[#E5DBD0] bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A77B85]">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
              AI Outfit Studio
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323]">
              Curated Outfit Pairings
            </h2>
            <p className="text-xs text-[#6B6562]">
              Ranked for{" "}
              <strong className="text-[#242323]">
                {location?.displayName || location?.name || "your city"}
              </strong>{" "}
              at{" "}
              <strong className="text-[#242323]">
                {weather ? `${Math.round(weather.temperature)}°C` : "ambient climate"}
              </strong>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefreshLooks}
              disabled={curating}
              className="inline-flex items-center gap-2 rounded-full border border-[#D6C8B9] bg-[#FDFBF8] px-5 py-2.5 text-xs font-semibold text-[#242323] transition hover:border-[#C98F91] hover:bg-[#F2ECE4] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#C98F91] ${curating ? "animate-spin" : ""}`} />
              <span>{curating ? "Refreshing..." : "Refresh Looks"}</span>
            </button>

            {onOpenWardrobe && (
              <button
                type="button"
                onClick={onOpenWardrobe}
                className="inline-flex items-center gap-2 rounded-full bg-[#242323] px-5 py-2.5 text-xs font-semibold text-[#F8F5F0] transition hover:bg-[#3A3737]"
              >
                <Shirt className="h-3.5 w-3.5 text-[#C5A46D]" />
                <span>Closet ({wardrobe.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Occasion Pills */}
        <div className="mt-7 pt-5 border-t border-[#E5DBD0] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#242323]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#6C765E]" />
            <span>Occasion</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["All", "Casual", "Office", "Weekend"].map((occ) => (
              <button
                key={occ}
                type="button"
                onClick={() => setSelectedOccasion(occ)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  selectedOccasion === occ
                    ? "bg-[#242323] text-[#F8F5F0] shadow-xs"
                    : "border border-[#E5DBD0] bg-[#FDFBF8] text-[#6B6562] hover:border-[#C98F91] hover:text-[#242323]"
                }`}
              >
                {occ}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Outfit Cards Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        {filteredCapsules.map((capsule) => {
          const isSaved = !!savedLooks[capsule.id];
          const vote = lookFeedback[capsule.id] || null;

          return (
            <article
              key={capsule.id}
              className={`editorial-card flex flex-col justify-between rounded-3xl p-6 sm:p-7 ${
                vote === "disliked" ? "opacity-75" : ""
              }`}
            >
              <div>
                {/* Top Badges & Compatibility */}
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#F6ECEC] px-2.5 py-0.5 text-[11px] font-semibold text-[#A77B85]">
                        {capsule.occasion}
                      </span>
                      <span className="rounded-full bg-[#EFF2EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#6C765E]">
                        {capsule.matchScore}% Match
                      </span>
                      {capsule.weatherSuitability && (
                        <span className="rounded-full border border-[#E5DBD0] bg-[#FDFBF8] px-2.5 py-0.5 text-[10px] font-medium text-[#242323]">
                          {capsule.weatherSuitability}
                        </span>
                      )}
                      {capsule.isPreview && (
                        <span className="rounded-full bg-[#F7F1E6] px-2.5 py-0.5 text-[10px] font-semibold text-[#8A6D3B]">
                          Preview
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
                      {capsule.title}
                    </h3>
                  </div>

                  {/* Compatibility Circle */}
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#E5DBD0] bg-[#FDFBF8]">
                    <span className="font-serif-editorial text-lg font-bold text-[#242323] leading-none">
                      {capsule.matchScore}
                    </span>
                    <span className="text-[9px] font-semibold uppercase text-[#C5A46D]">
                      Fit%
                    </span>
                  </div>
                </div>

                {/* Visual Garment Strip */}
                <div className="mb-5 rounded-2xl border border-[#E5DBD0] bg-[#F8F5F0] p-4">
                  <div className="flex items-center justify-between mb-3 text-[11px] font-semibold text-[#242323]">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-[#C98F91]" />
                      Pieces ({capsule.items?.length || capsule.itemsPlaceholder?.length})
                    </span>
                    <span className="text-[#6C765E]">
                      {capsule.isPreview ? "Sample Edit" : "Your Closet"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {capsule.items
                      ? capsule.items.map((item, idx) => (
                          <div
                            key={item._id || idx}
                            className="group/item overflow-hidden rounded-xl border border-[#E5DBD0] bg-white p-2 text-center transition hover:border-[#C98F91]"
                          >
                            {item.imageUrl ? (
                              <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#F2ECE4] mb-2">
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover/item:scale-105"
                                />
                              </div>
                            ) : (
                              <div className="flex aspect-[3/4] w-full items-center justify-center rounded-lg bg-[#F2ECE4] text-xs text-[#6B6562] mb-2">
                                {item.category}
                              </div>
                            )}
                            <p className="text-xs font-semibold text-[#242323] truncate">
                              {item.name}
                            </p>
                            <span className="text-[10px] font-medium text-[#6C765E]">
                              {item.category}
                            </span>
                          </div>
                        ))
                      : capsule.itemsPlaceholder?.map((p, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D6C8B9] bg-white p-4 text-center min-h-[110px]"
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A46D] mb-1">
                              {p.category}
                            </span>
                            <span className="text-xs font-semibold text-[#242323]">
                              {p.name}
                            </span>
                            <span className="text-[10px] text-[#6B6562] mt-0.5">
                              {p.color}
                            </span>
                          </div>
                        ))}
                  </div>
                </div>

                {/* Weather & Stylist Explanation */}
                <div className="space-y-3">
                  {capsule.weatherBadges && capsule.weatherBadges.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {capsule.weatherBadges.map((badge, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 rounded-full bg-[#F2ECE4] px-2.5 py-0.5 text-[10px] font-semibold text-[#242323]"
                        >
                          <Check className="h-2.5 w-2.5 text-[#6C765E]" />
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}

                  {capsule.weatherExplanation && (
                    <div className="rounded-2xl border border-[#C98F91]/25 bg-[#F6ECEC]/55 p-3.5 text-xs text-[#242323]">
                      <span className="font-semibold text-[#A77B85] block mb-0.5">
                        Weather Fit
                      </span>
                      <p className="leading-relaxed text-[#6B6562]">
                        {capsule.weatherExplanation}
                      </p>
                    </div>
                  )}

                  <div className="rounded-2xl border border-[#A5AD98]/30 bg-[#EFF2EC]/55 p-3.5 text-xs text-[#242323]">
                    <span className="font-semibold text-[#6C765E] block mb-0.5">
                      Styling Tip
                    </span>
                    <span className="text-[#6B6562]">{capsule.stylingNotes}</span>
                  </div>
                </div>
              </div>

              {/* Interactive Feedback Bar: Like / Dislike / Save */}
              <div className="mt-6 pt-4 border-t border-[#E5DBD0] flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFeedback(capsule.id, "liked")}
                    aria-label="Like outfit"
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      vote === "liked"
                        ? "border-[#A5AD98] bg-[#EFF2EC] text-[#6C765E]"
                        : "border-[#E5DBD0] bg-white text-[#6B6562] hover:border-[#A5AD98] hover:text-[#242323]"
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{vote === "liked" ? "Liked" : "Like"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedback(capsule.id, "disliked")}
                    aria-label="Dislike outfit"
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      vote === "disliked"
                        ? "border-[#C98F91] bg-[#F6ECEC] text-[#A77B85]"
                        : "border-[#E5DBD0] bg-white text-[#6B6562] hover:border-[#C98F91] hover:text-[#242323]"
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    <span>{vote === "disliked" ? "Pass" : "Pass"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSaveLook(capsule.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    isSaved
                      ? "bg-[#242323] text-[#F8F5F0]"
                      : "border border-[#D6C8B9] bg-white text-[#242323] hover:border-[#C98F91] hover:bg-[#F6ECEC]/60"
                  }`}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${
                      isSaved ? "fill-[#C5A46D] text-[#C5A46D]" : "text-[#C98F91]"
                    }`}
                  />
                  <span>{isSaved ? "Saved" : "Save Look"}</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Wardrobe Expansion Callout */}
      {wardrobe.length < 4 && (
        <section className="rounded-3xl border border-dashed border-[#C98F91]/60 bg-[#F6ECEC]/40 p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#242323] text-[#C5A46D]">
            <Shirt className="h-5 w-5" />
          </div>
          <h4 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
            Expand Your Capsule Possibilities
          </h4>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-[#6B6562] mt-1.5 mb-5">
            You have <strong className="text-[#242323]">{wardrobe.length}</strong> pieces. Add tops, bottoms, and outerwear for personalized AI outfits.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="rounded-full bg-[#242323] px-6 py-2.5 text-xs font-semibold text-[#F8F5F0] shadow-xs transition hover:bg-[#3A3737]"
            >
              Add Pieces →
            </button>
            {onOpenStyleProfile && (
              <button
                type="button"
                onClick={onOpenStyleProfile}
                className="rounded-full border border-[#D6C8B9] bg-white px-5 py-2.5 text-xs font-semibold text-[#242323] transition hover:bg-[#F2ECE4]"
              >
                Review Style Profile
              </button>
            )}
          </div>
        </section>
      )}

      <LocationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelectLocation={handleLocationPicked}
        currentLocation={location}
      />
    </div>
  );
}
