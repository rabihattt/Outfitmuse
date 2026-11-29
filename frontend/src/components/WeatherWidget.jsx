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
      colors: ["#E8DED3", "#A5AD98", "#F8F5F0"],
      names: "Soft Beige, Sage & Ivory",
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
      colors: ["#242323", "#A77B85", "#A5AD98"],
      names: "Charcoal, Dusty Mauve & Sage",
      mood: "Rain-Ready Poise",
    };
  }

  if (temp >= 26) {
    return {
      colors: ["#F8F5F0", "#C98F91", "#C5A46D"],
      names: "Warm Ivory, Muted Rose & Gold",
      mood: "High Summer Radiance",
    };
  }

  if (temp <= 10) {
    return {
      colors: ["#242323", "#A77B85", "#E8DED3"],
      names: "Charcoal, Mauve & Soft Beige",
      mood: "Insulated Tailoring",
    };
  }

  return {
    colors: ["#E8DED3", "#A5AD98", "#C5A46D"],
    names: "Beige, Sage & Champagne Gold",
    mood: "Natural Daylight",
  };
};

const getStylingAdvice = (weather) => {
  if (!weather) {
    return {
      headline: "Transitional Balance",
      advice: "Ideal for light layering—pair crisp shirting with an unstructured outer layer.",
      keyPieces: "Light blazer, tailored trousers, leather loafers",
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
  const locationInfo = weatherData?.location || currentLocation || { name: "Paris", country: "France" };
  const palette = getAtmosphericPalette(weather);
  const advice = getStylingAdvice(weather);

  return (
    <>
      <section className="relative overflow-hidden rounded-3xl border border-[#E5DBD0] bg-white p-6 lg:p-8 shadow-xs">
        <div className="pointer-events-none absolute -right-4 -bottom-8 font-serif-editorial text-8xl lg:text-9xl font-semibold text-[#E8DED3]/45 select-none">
          CLIMATE
        </div>

        {/* Top Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EFF2EC] text-[#6C765E]">
              <CloudSun className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
                  Climate Styling
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF2EC] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6C765E]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6C765E] animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-xs text-[#6B6562]">
                Real-time meteorological pairing
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              title="Change city"
              className="flex items-center gap-2 rounded-full border border-[#D6C8B9] bg-[#FDFBF8] px-3.5 py-1.5 text-xs font-semibold text-[#242323] transition hover:border-[#C98F91] hover:bg-[#F2ECE4]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#C98F91]" />
              <span className="max-w-[140px] truncate sm:max-w-[200px]">
                {locationInfo.displayName || locationInfo.name || "Select City"}
                {locationInfo.country && !locationInfo.displayName ? `, ${locationInfo.country}` : ""}
              </span>
              <span className="text-[10px] font-semibold text-[#A77B85] underline underline-offset-2">
                Edit
              </span>
            </button>

            {onDetectLocation && (
              <button
                type="button"
                onClick={onDetectLocation}
                title="Detect GPS location"
                aria-label="Detect GPS location"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D6C8B9] bg-white text-[#6C765E] transition hover:border-[#C98F91] hover:bg-[#F2ECE4]"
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
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D6C8B9] bg-white text-[#C98F91] transition hover:border-[#C98F91] hover:bg-[#F2ECE4] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing || loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="relative z-10 mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#C98F91]/40 bg-[#F6ECEC] p-3.5 text-xs text-[#242323]">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#A77B85]" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="rounded-full border border-[#D6C8B9] bg-white px-3 py-1 text-[11px] font-semibold text-[#242323] transition hover:bg-[#F2ECE4]"
            >
              Retry
            </button>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 animate-pulse">
            <div className="h-36 rounded-2xl bg-[#E8DED3]/60" />
            <div className="md:col-span-2 h-36 rounded-2xl bg-[#F2ECE4]" />
          </div>
        ) : (
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Temperature Block */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#E5DBD0] bg-[#FDFBF8] p-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6C765E]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A5AD98]" />
                  {weather?.condition || "Pleasant Skies"}
                </span>
                {weather?.thermalCategory && (
                  <span className="rounded-full bg-[#F6ECEC] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#A77B85]">
                    {weather.thermalCategory}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 my-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#F6ECEC] text-[#C98F91]">
                  <WeatherConditionIcon
                    iconName={weather?.icon}
                    condition={weather?.condition}
                    className="h-8 w-8"
                  />
                </div>
                <div>
                  <div className="font-serif-editorial text-5xl font-semibold text-[#242323] leading-none">
                    {weather ? `${Math.round(weather.temperature)}°` : "21°"}
                    <span className="text-2xl text-[#9A938E] font-normal">C</span>
                  </div>
                  <p className="text-xs text-[#6B6562] mt-1.5">
                    Feels like{" "}
                    <strong className="text-[#242323]">
                      {weather ? `${Math.round(weather.feelsLike ?? weather.temperature)}°C` : "21°C"}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E5DBD0] text-center">
                <div className="rounded-xl bg-white border border-[#F2ECE4] py-2 px-1">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase text-[#6B6562]">
                    <Droplets className="h-3 w-3 text-[#A5AD98]" />
                    <span>Humidity</span>
                  </div>
                  <div className="text-xs font-bold text-[#242323] mt-0.5">
                    {weather?.humidity ?? 55}%
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-[#F2ECE4] py-2 px-1">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase text-[#6B6562]">
                    <Wind className="h-3 w-3 text-[#A5AD98]" />
                    <span>Wind</span>
                  </div>
                  <div className="text-xs font-bold text-[#242323] mt-0.5">
                    {weather?.windSpeed ?? 12} km/h
                  </div>
                </div>

                <div className="rounded-xl bg-white border border-[#F2ECE4] py-2 px-1">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase text-[#6B6562]">
                    <Umbrella className="h-3 w-3 text-[#A5AD98]" />
                    <span>Rain</span>
                  </div>
                  <div className="text-xs font-bold text-[#242323] mt-0.5">
                    {weather?.rainProbability ?? 10}%
                  </div>
                </div>
              </div>
            </div>

            {/* Styling Advisory */}
            <div className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[#E5DBD0] bg-[#F8F5F0]/75 p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A77B85]">
                    <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
                    {advice.headline}
                  </span>
                  <span className="text-[11px] font-medium text-[#6C765E]">
                    Atelier Note
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#242323] mt-2">
                  {advice.advice}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E5DBD0] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#6B6562] font-medium">Focus:</span>
                  <span className="rounded-full border border-[#D6C8B9] bg-white px-3 py-1 text-xs font-medium text-[#242323]">
                    {advice.keyPieces}
                  </span>
                </div>

                {onExploreWeatherOutfits && (
                  <button
                    type="button"
                    onClick={onExploreWeatherOutfits}
                    className="group inline-flex items-center gap-1.5 rounded-full bg-[#242323] px-4 py-2 text-xs font-semibold text-[#F8F5F0] transition hover:bg-[#3A3737]"
                  >
                    <span>Curate for Weather</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#C5A46D] transition-transform group-hover:translate-x-0.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Palette Harmony Strip */}
        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5DBD0] bg-[#FDFBF8] px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#242323]">Color Harmony</span>
            <div className="flex items-center gap-1.5">
              {palette.colors.map((color, idx) => (
                <span
                  key={idx}
                  className="h-4 w-4 rounded-full border border-black/10 transition-transform hover:scale-115"
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
            <span className="hidden sm:inline text-xs text-[#6B6562]">
              {palette.names}
            </span>
          </div>

          <span className="text-[11px] font-semibold text-[#6C765E]">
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
