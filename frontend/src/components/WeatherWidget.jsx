import { useState } from "react";
import {
  CloudSun,
  Sun,
  CloudRain,
  CloudLightning,
  Snowflake,
  Wind,
  Sparkles,
  MapPin,
  RefreshCw,
  Droplets,
  CloudFog,
  Navigation,
  AlertCircle,
  Umbrella,
  ArrowRight,
} from "lucide-react";
import LocationModal from "./LocationModal";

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

const getAtmosphericPalette = (weather) => {
  if (!weather) {
    return {
      colors: ["#F8EFDA", "#F2C5C7", "#DADDE2"],
      names: "Warm Cream, Soft Pink & Mist",
      mood: "Transitional Balance",
    };
  }

  const temp = weather.temperature;
  const isRain =
    weather.conditionCategory === "rainy" ||
    weather.conditionCategory === "stormy" ||
    (weather.condition || "").toLowerCase().includes("rain");

  if (isRain) {
    return {
      colors: ["#F7F1E4", "#D98286", "#DADDE2"],
      names: "Warm Ivory, Dusty Rose & Mist",
      mood: "Rain-Ready Poise",
    };
  }

  if (temp >= 26) {
    return {
      colors: ["#F7F1E4", "#F3ACA6", "#D98286"],
      names: "Warm Ivory, Coral Blush & Rose",
      mood: "High Summer Radiance",
    };
  }

  if (temp <= 10) {
    return {
      colors: ["#F7F1E4", "#D98286", "#F8EFDA"],
      names: "Warm Ivory, Dusty Rose & Cream",
      mood: "Insulated Tailoring",
    };
  }

  return {
    colors: ["#F8EFDA", "#F2C5C7", "#D98286"],
    names: "Cream, Soft Pink & Dusty Rose",
    mood: "Natural Daylight",
  };
};

const getStylingAdvice = (weather) => {
  if (!weather) {
    return {
      headline: "Your weather edit awaits",
      advice: "Choose a city to see a recommendation shaped around its current conditions.",
      keyPieces: "Personalized to your forecast",
    };
  }

  const temp = Math.round(weather.temperature);
  const feelsLike = Math.round(weather.feelsLike ?? temp);
  const humidity = weather.humidity || 50;
  const wind = weather.windSpeed || 0;
  const isRain =
    weather.conditionCategory === "rainy" ||
    weather.conditionCategory === "stormy" ||
    (weather.condition || "").toLowerCase().includes("rain");

  if (isRain) {
    return {
      headline: "Rain Defense",
      advice: `${weather.rainProbability || 75}% rain chance. Opt for water-resistant trench coats, darker hems, and closed leather footwear.`,
      keyPieces: "Gabardine trench, closed leather boots",
    };
  }

  if (temp >= 26) {
    return {
      headline: "Breathable Ease",
      advice: `${temp}°C (feels like ${feelsLike}°C)${humidity >= 65 ? ` with ${humidity}% humidity` : ""}. Prioritize airy linen and crisp cotton weaves.`,
      keyPieces: "Linen shirt, fluid dress, woven slides",
    };
  }

  if (temp <= 10) {
    return {
      headline: "Thermal Layering",
      advice: `${temp}°C (feels like ${feelsLike}°C). Anchor your silhouette with dense wool outerwear and fine knitwear.`,
      keyPieces: "Wool overcoat, ribbed knit, ankle boots",
    };
  }

  if (temp <= 17) {
    return {
      headline: "Cool Layering",
      advice: `${temp}°C with ${wind} km/h breeze. Start with a breathable base and finish with a structured jacket.`,
      keyPieces: "Tailored blazer, merino knit, loafers",
    };
  }

  return {
    headline: "Day-to-Evening Ease",
    advice: `${temp}°C under ${weather.description || "clear skies"}. Effortless poplin shirting and relaxed tailoring.`,
    keyPieces: "Poplin shirt, relaxed trousers, loafers",
  };
};

export default function WeatherWidget({
  weatherData,
  loading = false,
  error = "",
  currentLocation = null,
  onRefreshWeather,
  onSelectLocation,
  onDetectLocation,
  onExploreWeatherOutfits,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (onRefreshWeather && !isRefreshing) {
      setIsRefreshing(true);
      try {
        await onRefreshWeather();
      } finally {
        setTimeout(() => setIsRefreshing(false), 500);
      }
    }
  };

  const weather = weatherData?.weather || weatherData;
  const locationInfo = currentLocation || weatherData?.location || {};
  const palette = getAtmosphericPalette(weather);
  const advice = getStylingAdvice(weather);

  return (
    <>
      <section className="editorial-card relative overflow-hidden rounded-3xl p-6 lg:p-8">
        <div className="pointer-events-none absolute -right-4 -bottom-8 font-serif-editorial text-8xl lg:text-9xl font-semibold text-[#F8EFDA] select-none">
          CLIMATE
        </div>

        {/* Top Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F2C5C7]/55 text-[#D98286] ring-1 ring-[#D98286]/20">
              <CloudSun className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">
                  Atelier · Personal Styling Studio
                </h3>
                <span className="badge-sage inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D98286] animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-xs text-[#6E615F]">
                A considered edit for your local forecast
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              title="Change city"
              className="btn-outline-ivory flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs"
            >
              <MapPin className="h-3.5 w-3.5 text-[#D98286]" />
              <span className="max-w-[140px] truncate sm:max-w-[200px]">
                {locationInfo.displayName || locationInfo.name || "Choose a city"}
                {locationInfo.country && !locationInfo.displayName ? `, ${locationInfo.country}` : ""}
              </span>
              <span className="text-[10px] font-semibold text-[#D98286] underline underline-offset-2">
                Edit
              </span>
            </button>

            {onDetectLocation && (
              <button
                type="button"
                onClick={onDetectLocation}
                title="Detect GPS location"
                aria-label="Detect GPS location"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DADDE2] bg-white text-[#D98286] transition hover:border-[#D98286] hover:bg-[#F8EFDA] active:scale-95"
              >
                <Navigation className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || isRefreshing}
              title="Refresh weather"
              aria-label="Refresh weather"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DADDE2] bg-white text-[#D98286] transition hover:border-[#D98286] hover:bg-[#F8EFDA] active:scale-95 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing || loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="relative z-10 mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#D98286]/45 bg-[#F2C5C7]/35 p-3.5 text-xs text-[#2D2626]">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#2D2626]" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="rounded-full border border-[#DADDE2] bg-white px-3 py-1 text-[11px] font-semibold text-[#2D2626] transition hover:border-[#D98286] hover:bg-[#F8EFDA]"
            >
              Retry
            </button>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="skeleton-shimmer h-36 rounded-2xl" />
            <div className="skeleton-shimmer md:col-span-2 h-36 rounded-2xl" />
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Temperature Block */}
            <div className="atelier-temperature-panel lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#DADDE2] p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E615F]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D98286]" />
                  {weather?.condition || "Forecast pending"}
                </span>
                {weather?.thermalCategory && (
                  <span className="badge-soft-pink rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                    {weather.thermalCategory}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 my-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/90 border border-[#DADDE2]/80 text-[#D98286] shadow-xs">
                  <WeatherConditionIcon
                    iconName={weather?.icon}
                    condition={weather?.condition}
                    className="h-8 w-8"
                  />
                </div>
                <div>
                  <div className="font-serif-editorial text-5xl font-semibold text-[#2D2626] leading-none tabular-nums">
                    {weather ? `${Math.round(weather.temperature)}°` : "—"}
                    <span className="text-2xl text-[#8A7C79] font-normal">C</span>
                  </div>
                  <p className="text-xs text-[#6E615F] mt-1.5">
                    Feels like{" "}
                    <strong className="text-[#2D2626] tabular-nums">
                      {weather ? `${Math.round(weather.feelsLike ?? weather.temperature)}°C` : "—"}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#DADDE2]/80 text-center">
                <div className="rounded-xl bg-white/95 border border-[#DADDE2]/70 py-2 px-1">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase text-[#6E615F]">
                    <Droplets className="h-3 w-3 text-[#D98286]" />
                    <span>Humidity</span>
                  </div>
                  <div className="text-xs font-bold text-[#2D2626] mt-0.5 tabular-nums">
                    {weather?.humidity != null ? `${weather.humidity}%` : "—"}
                  </div>
                </div>

                <div className="rounded-xl bg-white/95 border border-[#DADDE2]/70 py-2 px-1">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase text-[#6E615F]">
                    <Wind className="h-3 w-3 text-[#D98286]" />
                    <span>Wind</span>
                  </div>
                  <div className="text-xs font-bold text-[#2D2626] mt-0.5 tabular-nums">
                    {weather?.windSpeed != null ? `${weather.windSpeed} km/h` : "—"}
                  </div>
                </div>

                <div className="rounded-xl bg-white/95 border border-[#DADDE2]/70 py-2 px-1">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase text-[#6E615F]">
                    <Umbrella className="h-3 w-3 text-[#D98286]" />
                    <span>Rainfall</span>
                  </div>
                  <div className="text-xs font-bold text-[#2D2626] mt-0.5 tabular-nums">
                    {weather?.precipitation != null ? `${weather.precipitation} mm` : "—"}
                  </div>
                </div>
              </div>
            </div>

            {/* Styling Advisory */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[#DADDE2] bg-white p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D98286]">
                    <Sparkles className="h-3.5 w-3.5 text-[#D98286]" />
                    {advice.headline}
                  </span>
                  <span className="rounded-full bg-[#F8EFDA] px-2.5 py-0.5 text-[10px] font-semibold text-[#6E615F]">
                    Atelier Note
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#2D2626] mt-2">
                  {advice.advice}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#DADDE2] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#6E615F] font-medium">Focus:</span>
                  <span className="rounded-full border border-[#DADDE2] bg-white px-3 py-1 text-xs font-medium text-[#2D2626]">
                    {advice.keyPieces}
                  </span>
                </div>

                {onExploreWeatherOutfits && (
                  <button
                    type="button"
                    onClick={onExploreWeatherOutfits}
                    className="btn-espresso group inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
                  >
                    <span>Curate for Weather</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#F3ACA6] transition-transform group-hover:translate-x-0.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Palette Harmony Strip */}
        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DADDE2] bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#2D2626]">Color Harmony</span>
            <div className="flex items-center gap-1.5">
              {palette.colors.map((color, idx) => (
                <span
                  key={idx}
                  className="h-4 w-4 rounded-full border border-[#DADDE2] shadow-2xs transition-transform hover:scale-125"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
            <span className="hidden sm:inline text-xs text-[#6E615F]">
              {palette.names}
            </span>
          </div>

          <span className="text-[11px] font-semibold text-[#2D2626]">
            {palette.mood}
          </span>
        </div>
      </section>

      <LocationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSelectLocation={onSelectLocation}
        currentLocation={locationInfo}
      />
    </>
  );
}
