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
  Heart,
  MessageCircle,
} from "lucide-react";
import LocationModal from "./LocationModal";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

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
  viewMode = "recommendations",
  onAskMuse,
}) {
  const [wardrobe, setWardrobe] = useState([]);
  const [profile, setProfile] = useState(null);
  const [capsules, setCapsules] = useState([]);
  const [gapSuggestions, setGapSuggestions] = useState([]);
  const [savedOutfits, setSavedOutfits] = useState([]);
  const [likedOutfits, setLikedOutfits] = useState([]);
  const [passedOutfits, setPassedOutfits] = useState([]);
  const [activeLookSection, setActiveLookSection] = useState("liked-looks");
  const [feedbackError, setFeedbackError] = useState("");
  const [weather, setWeather] = useState(initialWeatherData?.weather || initialWeatherData || null);
  const [location, setLocation] = useState(initialLocation || initialWeatherData?.location || { name: "", country: "" });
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
        if (activeLoc.name) params.append("name", activeLoc.name);
        if (activeLoc.country) params.append("country", activeLoc.country);
        if (activeLoc.state) params.append("state", activeLoc.state);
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
        const feedbackEntries = recData.feedback || [];
        setGapSuggestions(recData.gapSuggestions || []);
        setSavedOutfits(recData.savedOutfits || []);
        setLikedOutfits(feedbackEntries.filter((entry) => entry.liked).map((entry) => ({ outfitKey: entry.outfitKey, items: entry.itemIds })));
        setPassedOutfits(feedbackEntries.filter((entry) => entry.disliked).map((entry) => ({ outfitKey: entry.outfitKey, items: entry.itemIds })));
        setSavedLooks(Object.fromEntries(feedbackEntries.filter((entry) => entry.saved).map((entry) => [entry.outfitKey, true])));
        setLookFeedback(Object.fromEntries(feedbackEntries.filter((entry) => entry.liked || entry.disliked).map((entry) => [entry.outfitKey, entry.liked ? "liked" : "disliked"])));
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
      console.warn("Backend recommendations API fetch failed:", err);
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
      setCapsules([]);
      setGapSuggestions([]);
    } catch (e) {
      console.error("Fallback synthesis error:", e);
    }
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

  const sendFeedback = async (capsule, action, currentValue) => {
    const token = sessionStorage.getItem("token");
    const nextValue = !currentValue;
    const response = await fetch(`${API_URL}/recommendations/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ itemIds: capsule.items.map((item) => item._id), action, value: nextValue }),
    });
    if (!response.ok) { const body = await response.json().catch(() => ({})); setFeedbackError(body.message || "Could not update this look. Please try again."); return; }
    setFeedbackError("");
    const apply = (setter) => setter((prev) => nextValue
      ? [...prev.filter((outfit) => outfit.outfitKey !== capsule.outfitKey), { outfitKey: capsule.outfitKey, items: capsule.items }]
      : prev.filter((outfit) => outfit.outfitKey !== capsule.outfitKey));
    if (action === "saved") {
      setSavedLooks((prev) => ({ ...prev, [capsule.outfitKey]: nextValue })); apply(setSavedOutfits);
    } else {
      setLookFeedback((prev) => ({ ...prev, [capsule.outfitKey]: nextValue ? action : null }));
      apply(action === "liked" ? setLikedOutfits : setPassedOutfits);
      if (nextValue) setLookFeedback((prev) => ({ ...prev, [capsule.outfitKey]: action }));
    }
  };

  const filteredCapsules =
    selectedOccasion === "All"
      ? capsules
      : capsules.filter((c) => c.occasion?.toLowerCase() === selectedOccasion.toLowerCase());

  const looksSections = [
    { id: "liked-looks", title: "Liked Looks", subtitle: "Pieces that feel like you", outfits: likedOutfits, action: "liked", label: "Unlike Look", icon: ThumbsUp, accent: "#5F735B" },
    { id: "saved-looks", title: "Saved Looks", subtitle: "Your personal style archive", outfits: savedOutfits, action: "saved", label: "Unsave Look", icon: Bookmark, accent: "#D98286" },
    { id: "passed-looks", title: "Unliked Looks", subtitle: "Your feedback, remembered", outfits: passedOutfits, action: "disliked", label: "Remove Pass", icon: ThumbsDown, accent: "#8A7C79" },
  ];
  const activeLooks = looksSections.find((section) => section.id === activeLookSection) || looksSections[0];

  const looksLibrary = (
    <div className="space-y-8 animate-fade-in">
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-[#E7C8C8] bg-gradient-to-br from-[#FFFDF8] via-[#F9E9E7] to-[#F3EBDD] p-7 shadow-[0_22px_60px_-34px_rgba(91,57,57,0.35)] sm:p-10">
        <div className="pointer-events-none absolute -right-10 -top-24 -z-10 h-72 w-72 rounded-full bg-[#F2C5C7]/45 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 -z-10 h-56 w-56 rounded-full bg-[#DDE7D9]/70 blur-3xl" />
        <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D98286]/25 bg-white/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B25B60]"><Heart className="h-3.5 w-3.5 fill-current" /> Your style, collected</span>
            <h1 className="mt-4 font-serif-editorial text-4xl font-semibold tracking-tight text-[#2D2626] sm:text-5xl">Look Book</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#6E615F]">A home for the outfits you love, the ones you want to revisit, and the styles you’ve passed on.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {looksSections.map(({ id, title, outfits, icon: Icon, accent }) => <a key={id} href={`#${id}`} className="min-w-[88px] rounded-2xl border border-white/80 bg-white/75 px-3 py-3 text-center shadow-sm backdrop-blur transition hover:-translate-y-1 hover:shadow-md sm:min-w-[108px]"><Icon className="mx-auto h-4 w-4" style={{ color: accent }} /><strong className="mt-1 block font-serif-editorial text-xl text-[#2D2626]">{outfits.length}</strong><span className="text-[9px] font-semibold uppercase tracking-wider text-[#756967]">{title.split(" ")[0]}</span></a>)}
          </div>
        </div>
        <nav aria-label="Look Book collections" className="mt-8 grid grid-cols-1 gap-2 border-t border-[#D8C7C2]/70 pt-5 sm:grid-cols-3">{looksSections.map(({ id, title, outfits, icon: Icon, accent }) => <button key={id} type="button" aria-pressed={activeLookSection === id} onClick={() => setActiveLookSection(id)} className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${activeLookSection === id ? "border-[#D98286]/55 bg-white shadow-sm" : "border-white/80 bg-white/55 hover:bg-white/90"}`}><span className="flex items-center gap-2.5 text-xs font-semibold text-[#403635]"><Icon className="h-4 w-4" style={{ color: accent }} />{title}</span><span className="rounded-full bg-[#F7F1E4] px-2.5 py-1 text-[10px] font-bold tabular-nums text-[#5B4D4A]">{outfits.length}</span></button>)}</nav>
      </section>

      {feedbackError && <p role="alert" className="rounded-xl bg-[#F2C5C7]/30 p-3 text-sm text-[#B25B60]">{feedbackError}</p>}

      {(() => { const { id, title, subtitle, outfits, action, label, icon: Icon, accent } = activeLooks; return (
        <section id={id} key={id} className="scroll-mt-28 overflow-hidden rounded-[1.75rem] border border-[#E5DAD4] bg-white shadow-[0_18px_50px_-38px_rgba(45,38,38,0.48)]">
          <div className="flex items-center justify-between gap-4 border-b border-[#EEE8E2] bg-gradient-to-r from-[#FCF9F2] to-white px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: `${accent}18`, color: accent }}><Icon className="h-5 w-5" /></span><div><h2 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">{title}</h2><p className="mt-0.5 text-xs text-[#847673]">{subtitle}</p></div></div>
            <span className="rounded-full border border-[#E7DFD8] bg-white px-3 py-1.5 text-xs font-semibold tabular-nums text-[#4E4240]">{outfits.length} {outfits.length === 1 ? "look" : "looks"}</span>
          </div>
          {outfits.length === 0 ? <div className="flex min-h-44 flex-col items-center justify-center px-6 py-10 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F8EFDA]" style={{ color: accent }}><Icon className="h-6 w-6" /></span><p className="mt-4 font-serif-editorial text-xl font-semibold text-[#39302F]">Your collection starts with a look</p><p className="mt-1 max-w-sm text-xs leading-5 text-[#817572]">Visit AI Styling and choose a look to see it saved here.</p></div> : <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">{outfits.map((outfit, index) => <article key={outfit.outfitKey} className="group overflow-hidden rounded-2xl border border-[#E9E0D9] bg-[#FFFEFC] transition duration-300 hover:-translate-y-1 hover:border-[#D98286]/50 hover:shadow-[0_18px_38px_-24px_rgba(75,48,48,0.38)]" style={{ animationDelay: `${index * 45}ms` }}><div className="grid grid-cols-2 gap-1 bg-[#F7F1E4] p-1">{outfit.items?.filter(Boolean).map((item) => <div key={item._id} className="relative aspect-[4/4.5] overflow-hidden rounded-xl bg-[#EEE6DC]">{item.imageUrl ? <img src={item.imageUrl} alt={item.name || item.category} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center text-xs text-[#756967]">{item.category}</div>}<span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#403635] shadow-sm">{item.category}</span></div>)}</div><div className="p-4"><p className="font-serif-editorial text-lg font-semibold leading-snug text-[#302827]">{outfit.items?.filter(Boolean).map((item) => item.name).join(" · ") || "Saved outfit"}</p><div className="mt-2 flex flex-wrap gap-1.5">{[...new Set(outfit.items?.flatMap((item) => [item.color, ...(Array.isArray(item.occasion) ? item.occasion : item.occasion ? [item.occasion] : []), ...(item.styleTags || [])]).filter(Boolean) || [])].slice(0, 4).map((tag) => <span key={tag} className="rounded-full bg-[#F5F0E9] px-2.5 py-1 text-[10px] font-medium text-[#766A66]">{tag}</span>)}</div><button type="button" onClick={() => sendFeedback({ ...outfit, items: outfit.items }, action, true)} className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition hover:bg-[#FCF9F2]" style={{ borderColor: `${accent}55`, color: accent }}>{action === "liked" ? <ThumbsDown className="h-3.5 w-3.5" /> : action === "saved" ? <Bookmark className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}{label}</button></div></article>)}</div>}
        </section>
      ); })()}
    </div>
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#F2C5C7] border-t-[#D98286]" />
        <p className="mt-4 font-serif-editorial text-xl text-[#2D2626]">
          Curating weather-matched outfits...
        </p>
      </div>
    );
  }

  if (viewMode === "looks") return looksLibrary;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Compact Atmospheric Context Strip */}
      <section className="editorial-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl gradient-ivory-blush border border-[#DADDE2]/80 text-[#D98286]">
              <WeatherConditionIcon
                iconName={weather?.icon}
                condition={weather?.condition}
                className="h-7 w-7"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2D2626]">
                  <MapPin className="h-3.5 w-3.5 text-[#D98286]" />
                        {location?.displayName || location?.name || "Your location"}
                </span>
                <span className="badge-sage rounded-full px-2.5 py-0.5 text-[10px] font-semibold">
                  {weather?.condition || (weather?.unavailable ? "Weather unavailable" : "Weather not selected")}
                </span>
              </div>

              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="font-serif-editorial text-3xl font-semibold text-[#2D2626] tabular-nums">
                  {Number.isFinite(Number(weather?.temperature)) ? `${Math.round(weather.temperature)}°C` : "—"}
                </span>
                <span className="text-xs text-[#6E615F] tabular-nums">
                  {Number.isFinite(Number(weather?.feelsLike ?? weather?.temperature)) ? `Feels ${Math.round(weather.feelsLike ?? weather.temperature)}°C` : "Current conditions unavailable"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 rounded-full border border-[#DADDE2] bg-[#FCF9F2] px-4 py-2 text-xs text-[#6E615F] tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5 text-[#D98286]" />
                <strong className="text-[#2D2626]">{weather?.humidity ?? "—"}{weather?.humidity != null ? "%" : ""}</strong>
              </span>
              <span className="text-[#DADDE2]">•</span>
              <span className="inline-flex items-center gap-1">
                <Wind className="h-3.5 w-3.5 text-[#5F735B]" />
                <strong className="text-[#2D2626]">{weather?.windSpeed ?? "—"}{weather?.windSpeed != null ? " km/h" : ""}</strong>
              </span>
              <span className="text-[#DADDE2]">•</span>
              <span className="inline-flex items-center gap-1">
                <Umbrella className="h-3.5 w-3.5 text-[#D98286]" />
                <strong className="text-[#2D2626]">{weather?.rainProbability ?? "—"}{weather?.rainProbability != null ? "%" : ""}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="btn-outline-ivory inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
            >
              <MapPin className="h-3.5 w-3.5 text-[#D98286]" />
              <span>Change City</span>
            </button>
          </div>
        </div>
      </section>

      {/* AI Styling Header & Occasion Filter */}
      <section className="editorial-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D98286]">
              <Sparkles className="h-3.5 w-3.5 text-[#D98286]" />
              AI Outfit Studio
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#2D2626]">
              Curated Outfit Pairings
            </h2>
            <p className="text-xs text-[#6E615F]">
              Ranked for{" "}
              <strong className="text-[#2D2626]">
                {location?.displayName || location?.name || "your city"}
              </strong>{" "}
              at{" "}
              <strong className="text-[#2D2626] tabular-nums">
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
              className="btn-outline-ivory inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#D98286] ${curating ? "animate-spin" : ""}`} />
              <span>{curating ? "Refreshing..." : "Refresh Looks"}</span>
            </button>

            {onOpenWardrobe && (
              <button
                type="button"
                onClick={onOpenWardrobe}
                className="btn-espresso inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs"
              >
                <Shirt className="h-3.5 w-3.5 text-[#F3ACA6]" />
                <span className="tabular-nums">Closet ({wardrobe.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Occasion Pills */}
        <div className="mt-7 pt-5 border-t border-[#DADDE2] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2D2626]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#5F735B]" />
            <span>Occasion</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["All", "Casual", "Office", "Weekend"].map((occ) => (
              <button
                key={occ}
                type="button"
                onClick={() => setSelectedOccasion(occ)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  selectedOccasion === occ
                    ? "bg-[#D98286] text-white shadow-[0_8px_18px_-8px_rgba(217,130,134,0.65)]"
                    : "border border-[#DADDE2] bg-[#FCF9F2] text-[#6E615F] hover:border-[#D98286] hover:bg-[#F8EFDA] hover:text-[#2D2626]"
                }`}
              >
                {occ}
              </button>
            ))}
          </div>
        </div>
      </section>

      {!profile && (
        <section className="rounded-2xl border border-[#D98286]/25 bg-[#F2C5C7]/20 p-4 text-sm text-[#4E4240]">
          Add your Style Profile for recommendations grounded in your personal preferences.
          {onOpenStyleProfile && <button type="button" onClick={onOpenStyleProfile} className="ml-2 font-semibold text-[#B25B60] underline">Set up profile</button>}
        </section>
      )}

      {/* Outfit Cards Grid */}
      {feedbackError && <p role="alert" className="rounded-xl bg-[#F2C5C7]/30 p-3 text-sm text-[#B25B60]">{feedbackError}</p>}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        {filteredCapsules.map((capsule) => {
          const isSaved = !!savedLooks[capsule.outfitKey];
          const vote = lookFeedback[capsule.outfitKey] || null;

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
                      <span className="badge-soft-pink rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                        {capsule.occasion}
                      </span>
                      <span className="badge-sage rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums">
                        {capsule.styleMatch}% Style Match
                      </span>
                      {capsule.coordinationMatch != null && (
                        <span className="badge-ivory rounded-full px-2.5 py-0.5 text-[10px] font-medium tabular-nums">
                          Pairing {capsule.coordinationMatch}%
                        </span>
                      )}
                      {capsule.weatherSuitability && (
                        <span className="badge-ivory rounded-full px-2.5 py-0.5 text-[10px] font-medium">
                        Weather {capsule.weatherSuitability}%
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">
                      {capsule.title}
                    </h3>
                  </div>

                  {/* Compatibility Circle */}
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#DADDE2] gradient-ivory-blush shadow-2xs">
                    <span className="font-serif-editorial text-lg font-bold text-[#2D2626] leading-none tabular-nums">
                      {capsule.styleMatch}
                    </span>
                    <span className="text-[9px] font-semibold uppercase text-[#D98286]">
                      Style%
                    </span>
                  </div>
                </div>

                {/* Visual Garment Strip */}
                <div className="mb-5 rounded-2xl border border-[#DADDE2] bg-[#FCF9F2] p-4">
                  <div className="flex items-center justify-between mb-3 text-[11px] font-semibold text-[#2D2626]">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5 text-[#D98286]" />
                      Pieces ({capsule.items?.length || 0})
                    </span>
                    <span className="text-[#5F735B]">
                      Your Closet
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {capsule.items
                      ? capsule.items.map((item, idx) => (
                          <div
                            key={item._id || idx}
                            className="group/item overflow-hidden rounded-xl border border-[#DADDE2] bg-white p-2 text-center transition-all duration-250 hover:border-[#D98286] hover:shadow-xs"
                          >
                            {item.imageUrl ? (
                              <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#F8EFDA] mb-2">
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover/item:scale-105"
                                />
                              </div>
                            ) : (
                              <div className="flex aspect-[3/4] w-full items-center justify-center rounded-lg bg-[#F8EFDA] text-xs text-[#6E615F] mb-2">
                                {item.category}
                              </div>
                            )}
                            <p className="text-xs font-semibold text-[#2D2626] truncate">
                              {item.name}
                            </p>
                            <span className="text-[10px] font-medium text-[#5F735B]">
                              {item.category}
                            </span>
                          </div>
                        ))
                      : null}
                  </div>
                </div>

                {/* Weather & Stylist Explanation */}
                <div className="space-y-3">
                  {capsule.weatherBadges && capsule.weatherBadges.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {capsule.weatherBadges.map((badge, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 rounded-full bg-[#F8EFDA] border border-[#DADDE2]/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#2D2626]"
                        >
                          <Check className="h-2.5 w-2.5 text-[#5F735B]" />
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}

                  {capsule.weatherExplanation && (
                    <div className="rounded-2xl border border-[#D98286]/25 bg-[#F2C5C7]/25 p-3.5 text-xs text-[#2D2626]">
                      <span className="font-semibold text-[#B25B60] block mb-0.5">
                        Weather Fit
                      </span>
                      <p className="leading-relaxed text-[#4E4240]">
                        {capsule.weatherExplanation}
                      </p>
                    </div>
                  )}

                  <div className="rounded-2xl border border-[#5F735B]/20 bg-white p-3.5 text-xs text-[#2D2626]">
                    <span className="font-semibold text-[#5F735B] block mb-0.5">Weather Suitability · {capsule.weatherSuitability == null ? "Unavailable" : `${capsule.weatherSuitability}%`}</span>
                    <span className="text-[#4E4240]">This measure is separate from the {capsule.styleMatch}% style preference match.</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#4E4240]">{capsule.explanation}</p>

                  <div className="rounded-2xl border border-[#5F735B]/20 bg-[#EEF3EC]/70 p-3.5 text-xs text-[#2D2626]">
                    <span className="font-semibold text-[#5F735B] block mb-0.5">
                      Styling Tip
                    </span>
                    <span className="text-[#4E4240]">{capsule.stylingNotes}</span>
                  </div>
                </div>
              </div>

              {/* Interactive Feedback Bar: Like / Dislike / Save */}
              {onAskMuse && (
                <button
                  type="button"
                  onClick={() => onAskMuse(capsule, selectedOccasion)}
                  className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#D98286]/45 bg-[#F2C5C7]/20 px-4 py-2 text-xs font-semibold text-[#8F4D52] transition hover:border-[#D98286] hover:bg-[#F2C5C7]/40"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Ask Muse about this look
                </button>
              )}

              <div className="mt-6 pt-4 border-t border-[#DADDE2] flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => sendFeedback(capsule, "liked", vote === "liked")}
                    aria-label="Like outfit"
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                      vote === "liked"
                        ? "border-[#5F735B]/45 bg-[#EEF3EC] text-[#5F735B]"
                        : "border-[#DADDE2] bg-white text-[#6E615F] hover:border-[#5F735B]/50 hover:text-[#2D2626]"
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{vote === "liked" ? "Liked" : "Like"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => sendFeedback(capsule, "disliked", vote === "disliked")}
                    aria-label="Dislike outfit"
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                      vote === "disliked"
                        ? "border-[#D98286] bg-[#F2C5C7]/45 text-[#B25B60]"
                        : "border-[#DADDE2] bg-white text-[#6E615F] hover:border-[#D98286] hover:text-[#2D2626]"
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                    <span>{vote === "disliked" ? "Pass" : "Pass"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => sendFeedback(capsule, "saved", isSaved)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition active:scale-95 ${
                    isSaved
                      ? "bg-[#2D2626] text-[#F7F1E4] shadow-xs"
                      : "border border-[#DADDE2] bg-white text-[#2D2626] hover:border-[#D98286] hover:bg-[#F2C5C7]/35"
                  }`}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${
                      isSaved ? "fill-[#F3ACA6] text-[#F3ACA6]" : "text-[#D98286]"
                    }`}
                  />
                  <span>{isSaved ? "Saved" : "Save Look"}</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {gapSuggestions.length > 0 && (
        <section className="rounded-3xl border border-[#5F735B]/20 bg-[#EEF3EC]/70 p-6">
          <h3 className="font-serif-editorial text-xl font-semibold text-[#2D2626]">Optional styling possibilities</h3>
          <ul className="mt-2 space-y-1 text-sm text-[#4E4240]">
            {gapSuggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}
          </ul>
        </section>
      )}

      {filteredCapsules.length === 0 && (
        <section className="editorial-card rounded-3xl p-8 text-center">
          <h3 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">Your wardrobe is ready for a fresh combination</h3>
          <p className="mt-2 text-sm text-[#6E615F]">Add a few clothing pieces to your wardrobe and OutfitMuse will build recommendations from what you own.</p>
          {onOpenWardrobe && <button type="button" onClick={onOpenWardrobe} className="btn-primary mt-5 rounded-full px-6 py-2.5 text-xs">Open Wardrobe</button>}
        </section>
      )}

      {/* Wardrobe Expansion Callout */}
      {wardrobe.length < 4 && (
        <section className="rounded-3xl border border-dashed border-[#D98286]/60 bg-[#F2C5C7]/20 p-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full gradient-pastel-rose text-white shadow-sm">
            <Shirt className="h-5 w-5" />
          </div>
          <h4 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">
            Explore more styling possibilities whenever you’re ready
          </h4>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-[#6E615F] mt-1.5 mb-5">
            A few more wardrobe pieces can open up fresh combinations from the clothes you love.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenWardrobe}
              className="btn-primary rounded-full px-6 py-2.5 text-xs"
            >
              Add Pieces →
            </button>
            {onOpenStyleProfile && (
              <button
                type="button"
                onClick={onOpenStyleProfile}
                className="btn-outline-ivory rounded-full px-5 py-2.5 text-xs"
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
