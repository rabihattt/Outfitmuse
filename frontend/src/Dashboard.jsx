import { useState, useEffect } from "react";
import {
  Sparkles,
  Shirt,
  Layers,
  Plus,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Palette,
} from "lucide-react";
import WeatherWidget from "./components/WeatherWidget";
import FLATLAY_IMAGE from "./assets/editorial-flatlay.jpg";

const API_URL = "http://localhost:5000/api";

export default function Dashboard({
  user,
  onOpenWardrobe,
  onOpenRecommendations,
  onOpenStyleProfile,
  onAddClothes,
  weatherData,
  weatherLoading = false,
  weatherError = "",
  currentLocation = null,
  onRefreshWeather,
  onSelectLocation,
  onDetectLocation,
}) {
  const [wardrobeCount, setWardrobeCount] = useState(0);
  const [recentItems, setRecentItems] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) return;

      try {
        setLoading(true);

        const wardrobeRes = await fetch(`${API_URL}/wardrobe`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const wardrobeData = await wardrobeRes.json();
        if (wardrobeRes.ok && wardrobeData.items) {
          setWardrobeCount(wardrobeData.items.length);
          setRecentItems(wardrobeData.items.slice(0, 4));
        }

        const profileRes = await fetch(`${API_URL}/style-profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const profileData = await profileRes.json();
        if (profileRes.ok && profileData.profile) {
          setProfile(profileData.profile);
        }
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getGreetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const primaryStyle = profile?.preferredStyles?.[0] || "Contemporary Minimalist";
  const bodyShape = profile?.bodyShape || "Personal Fit";
  const weather = weatherData?.weather || weatherData;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D6C8B9] bg-[#242323] text-[#F8F5F0] shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E8DED3]">
                  <Sparkles className="h-3 w-3 text-[#C5A46D]" />
                  Daily Atelier
                </span>
                {weather && (
                  <span className="rounded-full bg-[#A5AD98]/20 px-3 py-1 text-[11px] font-medium text-[#E8DED3]">
                    {Math.round(weather.temperature)}°C • {weather.condition}
                  </span>
                )}
              </div>

              <h1 className="font-serif-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-[#F8F5F0] leading-[1.08]">
                {getGreetingTime()}, {user?.name || "Curator"}.
              </h1>

              <p className="max-w-xl text-xs sm:text-sm leading-relaxed text-[#E8DED3]/85">
                Today’s edit centers on{" "}
                <span className="text-white font-medium underline decoration-[#C98F91] underline-offset-4">
                  {primaryStyle}
                </span>{" "}
                proportions tuned to your closet and weather.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#E8DED3]/80">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#A5AD98]" />
                  {bodyShape}
                </span>
                <span className="text-[#C5A46D]">•</span>
                <span>{wardrobeCount} Pieces</span>
                <span className="text-[#C5A46D]">•</span>
                <span>{profile?.preferredOccasions?.[0] || "Everyday Chic"}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenRecommendations}
                className="group inline-flex items-center gap-2 rounded-full bg-[#F8F5F0] px-6 py-3 text-xs font-semibold text-[#242323] shadow-md transition-all hover:bg-[#E8DED3]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#C98F91]" />
                <span>Curate Today&apos;s Look</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={onOpenWardrobe}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/8 px-5 py-3 text-xs font-semibold text-[#F8F5F0] backdrop-blur-md transition hover:bg-white/15"
              >
                <Shirt className="h-3.5 w-3.5 text-[#C5A46D]" />
                <span>Wardrobe ({wardrobeCount})</span>
              </button>
            </div>
          </div>

          {/* Right Editorial Visual */}
          <div className="hidden lg:block lg:col-span-4 relative overflow-hidden">
            <img
              src={FLATLAY_IMAGE}
              alt="Curated Styling Edit"
              className="h-full w-full object-cover opacity-90 transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#242323] via-[#242323]/20 to-transparent" />
          </div>
        </div>
      </section>

      {/* Metrics Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <button
          type="button"
          onClick={onOpenWardrobe}
          className="luxury-card text-left rounded-2xl p-5 sm:p-6 group stagger-1 animate-fade-in"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6562]">
              Closet Pieces
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2ECE4] text-[#242323] transition-colors group-hover:bg-[#242323] group-hover:text-[#F8F5F0]">
              <Shirt className="h-4 w-4" />
            </div>
          </div>
          <div className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323]">
            {loading ? "—" : wardrobeCount}
          </div>
          <p className="mt-1 text-[11px] font-medium text-[#6C765E]">
            Catalogued pieces
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenRecommendations}
          className="luxury-card text-left rounded-2xl p-5 sm:p-6 group stagger-2 animate-fade-in"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6562]">
              Outfit Ideas
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F6ECEC] text-[#C98F91] transition-colors group-hover:bg-[#C98F91] group-hover:text-white">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323]">
            {wardrobeCount > 0 ? wardrobeCount * 3 + 2 : "12"}
          </div>
          <p className="mt-1 text-[11px] font-medium text-[#6B6562]">
            Pairings ready
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenStyleProfile}
          className="luxury-card text-left rounded-2xl p-5 sm:p-6 group stagger-3 animate-fade-in"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6562]">
              Aesthetic
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF2EC] text-[#6C765E] transition-colors group-hover:bg-[#6C765E] group-hover:text-white">
              <Palette className="h-4 w-4" />
            </div>
          </div>
          <div className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#242323] truncate">
            {profile?.preferredStyles?.[0] || "Curated"}
          </div>
          <p className="mt-2 text-[11px] font-medium text-[#6C765E]">
            Profile active ✓
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenRecommendations}
          className="luxury-card text-left rounded-2xl p-5 sm:p-6 group stagger-4 animate-fade-in"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6562]">
              Harmony
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F7F1E6] text-[#C5A46D] transition-colors group-hover:bg-[#C5A46D] group-hover:text-white">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323]">
            97%
          </div>
          <p className="mt-1 text-[11px] font-medium text-[#6B6562]">
            Climate &amp; color fit
          </p>
        </button>
      </section>

      {/* Atmospheric Weather Widget */}
      <WeatherWidget
        weatherData={weatherData}
        loading={weatherLoading}
        error={weatherError}
        currentLocation={currentLocation}
        onRefreshWeather={onRefreshWeather}
        onSelectLocation={onSelectLocation}
        onDetectLocation={onDetectLocation}
        onExploreWeatherOutfits={onOpenRecommendations}
      />

      {/* Two Column: Today's Edit + Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Left 8 Cols: Recommended Preview */}
        <div className="lg:col-span-8 rounded-3xl border border-[#E5DBD0] bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A77B85]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C98F91] animate-pulse" />
                Daily Curation
              </span>
              <h3 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#242323] mt-0.5">
                Today&apos;s Recommended Edit
              </h3>
            </div>

            <button
              type="button"
              onClick={onOpenRecommendations}
              className="group inline-flex items-center gap-1.5 rounded-full border border-[#E5DBD0] px-4 py-2 text-xs font-semibold text-[#242323] transition hover:border-[#C98F91] hover:bg-[#F2ECE4]"
            >
              <span>All Outfits</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#C98F91] transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="rounded-2xl border border-[#E5DBD0] bg-[#FDFBF8] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5DBD0]">
              <div>
                <span className="rounded-full bg-[#F6ECEC] px-3 py-1 text-[11px] font-semibold text-[#A77B85]">
                  {weather
                    ? `${Math.round(weather.temperature)}°C • ${weather.condition}`
                    : profile?.preferredOccasions?.[0] || "Elevated Casual"}
                </span>
                <h4 className="font-serif-editorial text-xl font-semibold text-[#242323] mt-2">
                  Harmonized Neutral Capsule
                </h4>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF2EC] px-3 py-1.5 text-xs font-semibold text-[#6C765E]">
                <span>98% Match</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-[#6B6562] py-4">
              Balanced vertical lines tailored to your{" "}
              <strong className="text-[#242323]">
                {profile?.preferredFits?.[0] || "Relaxed Fit"}
              </strong>{" "}
              preference and current forecast.
            </p>

            {/* Visual Garment Preview Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recentItems.length > 0 ? (
                recentItems.slice(0, 3).map((item) => (
                  <div
                    key={item._id}
                    onClick={onOpenWardrobe}
                    className="group cursor-pointer flex items-center gap-3 rounded-xl border border-[#E5DBD0] bg-white p-2.5 transition hover:border-[#C98F91] hover:shadow-xs"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#F2ECE4]">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#242323] truncate">
                        {item.name}
                      </p>
                      <p className="text-[10px] font-medium text-[#6C765E]">
                        {item.category}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <>
                  {[
                    { tag: "TOP", name: "Ivory Silk Blouse" },
                    { tag: "BTM", name: "Tailored Trousers" },
                    { tag: "SHOE", name: "Leather Loafers" },
                  ].map((placeholder) => (
                    <div
                      key={placeholder.tag}
                      className="flex items-center gap-3 rounded-xl border border-dashed border-[#D6C8B9] bg-white p-3"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F2ECE4] text-[10px] font-bold tracking-wider text-[#242323]">
                        {placeholder.tag}
                      </span>
                      <span className="text-xs font-medium text-[#6B6562]">
                        {placeholder.name}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between pt-4 border-t border-[#E5DBD0] text-xs">
              <span className="font-medium text-[#6C765E]">
                ✓ {weather ? `Tuned for ${Math.round(weather.temperature)}°C` : "Silhouette Tested"}
              </span>
              <button
                type="button"
                onClick={onOpenRecommendations}
                className="font-semibold text-[#242323] transition hover:text-[#C98F91]"
              >
                Open Lookbook →
              </button>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Actions + Editorial Rule */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-3xl border border-[#E5DBD0] bg-white p-6 shadow-xs">
            <h3 className="font-serif-editorial text-xl font-semibold text-[#242323] mb-4">
              Quick Actions
            </h3>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onAddClothes || onOpenWardrobe}
                className="group flex w-full items-center justify-between rounded-2xl border border-[#E5DBD0] bg-[#FDFBF8] px-4 py-3 text-xs font-semibold text-[#242323] transition hover:border-[#C98F91] hover:bg-[#F6ECEC]/50"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="h-4 w-4 text-[#C98F91]" />
                  <span>Add Garment</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#9A938E] transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={onOpenStyleProfile}
                className="group flex w-full items-center justify-between rounded-2xl border border-[#E5DBD0] bg-[#FDFBF8] px-4 py-3 text-xs font-semibold text-[#242323] transition hover:border-[#A5AD98] hover:bg-[#EFF2EC]/60"
              >
                <span className="flex items-center gap-2.5">
                  <Palette className="h-4 w-4 text-[#6C765E]" />
                  <span>Edit Style Profile</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#9A938E] transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={onOpenRecommendations}
                className="group flex w-full items-center justify-between rounded-2xl border border-[#E5DBD0] bg-[#FDFBF8] px-4 py-3 text-xs font-semibold text-[#242323] transition hover:border-[#C5A46D] hover:bg-[#F7F1E6]/60"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-[#C5A46D]" />
                  <span>AI Outfit Studio</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[#9A938E] transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-[#E5DBD0] bg-gradient-to-br from-[#F2ECE4] to-[#F8F5F0] p-6">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A77B85]">
              Style Principle
            </span>
            <h4 className="font-serif-editorial text-xl font-semibold text-[#242323] mt-1 mb-2">
              The 3-Piece Rule
            </h4>
            <p className="text-xs leading-relaxed text-[#6B6562]">
              Pair a clean foundation with one structural layer and a deliberate accessory for instant polish.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
