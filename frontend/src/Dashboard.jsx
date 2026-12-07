import { useEffect, useState } from "react";
import {
  ArrowRight,
  Layers,
  Palette,
  Plus,
  Shirt,
  Sparkles,
  Wind,
} from "lucide-react";
import WeatherWidget from "./components/WeatherWidget";
import SmartColorRecommendations from "./components/SmartColorRecommendations";
import FLATLAY_IMAGE from "./assets/editorial-flatlay.jpg";

const API_URL = "http://localhost:5000/api";
const CATEGORY_COLORS = ["#D98286", "#F3ACA6", "#F2C5C7", "#DADDE2", "#F8EFDA"];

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
  const [wardrobeItems, setWardrobeItems] = useState([]);
  const [recentItems, setRecentItems] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const headers = { Authorization: `Bearer ${token}` };
        const [wardrobeRes, profileRes] = await Promise.all([
          fetch(`${API_URL}/wardrobe`, { headers }),
          fetch(`${API_URL}/style-profile`, { headers }),
        ]);
        const [wardrobeData, profileData] = await Promise.all([
          wardrobeRes.json(),
          profileRes.json(),
        ]);

        if (wardrobeRes.ok && Array.isArray(wardrobeData.items)) {
          setWardrobeItems(wardrobeData.items);
          setRecentItems(wardrobeData.items.slice(0, 4));
        }
        if (profileRes.ok && profileData.profile) setProfile(profileData.profile);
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

  const wardrobeCount = wardrobeItems.length;
  const weather = weatherData?.weather || weatherData;
  const primaryStyle = profile?.preferredStyles?.[0];
  const categoryCounts = wardrobeItems.reduce((counts, item) => {
    const category = item.category?.trim() || "Uncategorized";
    counts[category] = (counts[category] || 0) + 1;
    return counts;
  }, {});
  const categories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
  const chartStops = categories.map(([, count], index) => {
    const precedingCount = categories
      .slice(0, index)
      .reduce((total, [, categoryCount]) => total + categoryCount, 0);
    const start = (precedingCount / wardrobeCount) * 100;
    const end = ((precedingCount + count) / wardrobeCount) * 100;
    return `${CATEGORY_COLORS[index % CATEGORY_COLORS.length]} ${start}% ${end}%`;
  });

  return (
    <div className="dashboard-editorial space-y-7 sm:space-y-9 animate-fade-in">
      <section className="dashboard-hero relative isolate overflow-hidden rounded-[2rem] border border-[#DADDE2] bg-white shadow-[0_24px_64px_-38px_rgba(45,38,38,0.38)]">
        <div className="grid min-h-[330px] grid-cols-1 lg:grid-cols-12">
          <div className="relative z-10 flex flex-col justify-between gap-10 p-7 sm:p-10 lg:col-span-8 lg:p-12">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D98286]/25 bg-[#F2C5C7]/35 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#2D2626]">
                  <Sparkles className="h-3.5 w-3.5" /> Personal style, thoughtfully composed
                </span>
                {weather && (
                  <span className="rounded-full border border-[#DADDE2] bg-white/80 px-3 py-1.5 text-[11px] font-medium text-[#4E4240] tabular-nums">
                    {Math.round(weather.temperature)}°C · {weather.condition}
                  </span>
                )}
              </div>
              <p className="mt-9 text-[11px] font-semibold uppercase tracking-[0.23em] text-[#2D2626]">{getGreetingTime()}{user?.name ? `, ${user.name}` : ""}</p>
              <h1 className="mt-2 max-w-2xl font-serif-editorial text-4xl font-medium leading-[1.05] tracking-tight text-[#2D2626] sm:text-6xl">
                Your wardrobe,<br className="hidden sm:block" /> in a new light.
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-[#6E615F]">
                {primaryStyle
                  ? `A personal edit shaped around your ${primaryStyle.toLowerCase()} sensibility.`
                  : "A personal styling studio for the pieces you love and the looks still to come."}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#6E615F]">
                {profile?.bodyShape && <span>Fit profile · {profile.bodyShape}</span>}
                {profile?.preferredOccasions?.[0] && <span>For · {profile.preferredOccasions[0]}</span>}
                {currentLocation?.name && <span>Weather in · {currentLocation.displayName || currentLocation.name}</span>}
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={onOpenRecommendations} className="group inline-flex items-center gap-2 rounded-full bg-[#2D2626] px-5 py-3 text-xs font-semibold text-[#F7F1E4] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#4E4240]">
                <Sparkles className="h-4 w-4 text-[#F3ACA6]" /> Curate a look <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </button>
              <button type="button" onClick={onOpenWardrobe} className="inline-flex items-center gap-2 rounded-full border border-[#DADDE2] bg-white px-5 py-3 text-xs font-semibold text-[#2D2626] transition duration-300 hover:-translate-y-0.5 hover:border-[#D98286] hover:bg-[#F7F1E4]">
                <Shirt className="h-4 w-4 text-[#D98286]" /> Open wardrobe
              </button>
            </div>
          </div>
          <div className="dashboard-hero-image relative min-h-56 overflow-hidden lg:col-span-4 lg:min-h-full">
            <img src={FLATLAY_IMAGE} alt="An editorial arrangement of wardrobe pieces" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2D2626]/45 via-transparent to-white/10 lg:bg-gradient-to-r lg:from-white lg:via-white/10 lg:to-transparent" />
            <span className="absolute bottom-5 right-5 rounded-full border border-white/70 bg-white/85 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#4E4240] backdrop-blur-sm">The daily edit · No. 01</span>
          </div>
        </div>
      </section>

      <SmartColorRecommendations onOpenRecommendations={onOpenRecommendations} />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button type="button" onClick={onOpenWardrobe} className="dashboard-stat dashboard-stat-featured group text-left">
          <span className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E615F]">Closet pieces <Shirt className="h-4 w-4 text-[#D98286]" /></span>
          <span className="mt-5 block font-serif-editorial text-5xl text-[#2D2626] tabular-nums">{loading ? "—" : wardrobeCount}</span>
          <span className="mt-1 block text-xs text-[#6E615F]">Pieces in your collection</span>
          <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#2D2626]">View your wardrobe <ArrowRight className="h-3.5 w-3.5 text-[#D98286] transition-transform group-hover:translate-x-1" /></span>
        </button>

        <button type="button" onClick={onOpenRecommendations} className="dashboard-stat group text-left">
          <span className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E615F]">Outfit ideas <Layers className="h-4 w-4 text-[#D98286]" /></span>
          <span className="mt-5 block font-serif-editorial text-3xl leading-tight text-[#2D2626]">Your next<br />combination awaits</span>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2D2626]">Explore recommendations <ArrowRight className="h-3.5 w-3.5 text-[#D98286] transition-transform group-hover:translate-x-1" /></span>
        </button>

        <button type="button" onClick={onOpenStyleProfile} className="dashboard-stat group text-left">
          <span className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E615F]">Personal aesthetic <Palette className="h-4 w-4 text-[#D98286]" /></span>
          <span className="mt-5 block truncate font-serif-editorial text-2xl leading-tight text-[#2D2626]">{primaryStyle || "Find your signature"}</span>
          <span className="mt-3 block text-xs text-[#6E615F]">{primaryStyle ? "Your style profile" : "Build your style profile"}</span>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2D2626]">{primaryStyle ? "Refine your aesthetic" : "Discover your style"} <ArrowRight className="h-3.5 w-3.5 text-[#D98286] transition-transform group-hover:translate-x-1" /></span>
        </button>

        <div className="dashboard-stat dashboard-harmony">
          <span className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E615F]">Style harmony <Wind className="h-4 w-4 text-[#D98286]" /></span>
          <span className="mt-5 block font-serif-editorial text-3xl text-[#2D2626]">Made for you</span>
          <span className="mt-2 block text-xs leading-5 text-[#6E615F]">Personal fit, preferred colors and local climate come together in your edit.</span>
        </div>
      </section>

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

      <section className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
        <div className="dashboard-panel xl:col-span-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="dashboard-eyebrow">From your collection</p>
              <h2 className="mt-2 font-serif-editorial text-3xl text-[#2D2626]">The pieces you reach for</h2>
              <p className="mt-1 text-sm text-[#6E615F]">A recent glimpse into your wardrobe.</p>
            </div>
            <button type="button" onClick={onOpenWardrobe} className="inline-flex items-center gap-1.5 rounded-full border border-[#DADDE2] px-4 py-2 text-xs font-semibold text-[#4E4240] transition hover:border-[#D98286] hover:bg-[#F7F1E4]">
              Full wardrobe <ArrowRight className="h-3.5 w-3.5 text-[#D98286]" />
            </button>
          </div>
          {recentItems.length ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {recentItems.map((item, index) => (
                <button key={item._id} type="button" onClick={onOpenWardrobe} className="group overflow-hidden rounded-2xl border border-[#DADDE2] bg-[#F7F1E4] text-left transition duration-300 hover:-translate-y-1 hover:border-[#D98286] hover:shadow-lg" style={{ animationDelay: `${index * 70}ms` }}>
                  <div className="aspect-[4/5] overflow-hidden bg-[#F8EFDA]">
                    {item.imageUrl ? <img src={item.imageUrl} alt={item.name || item.category || "Wardrobe piece"} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-[#D98286]"><Shirt className="h-10 w-10" /></div>}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-semibold text-[#2D2626]">{item.name || "Untitled piece"}</p>
                    <p className="mt-1 truncate text-[10px] uppercase tracking-wider text-[#8A7C79]">{item.category || "Uncategorized"}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-6 flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-[#DADDE2] bg-[#F7F1E4]/70 px-5 text-center">
              <Shirt className="h-8 w-8 text-[#D98286]" />
              <p className="mt-3 font-serif-editorial text-xl text-[#2D2626]">Your next favorite starts here.</p>
              <p className="mt-1 text-xs text-[#6E615F]">Add a piece to begin building your digital wardrobe.</p>
              <button type="button" onClick={onAddClothes || onOpenWardrobe} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2D2626] px-4 py-2.5 text-xs font-semibold text-[#F7F1E4] transition hover:bg-[#4E4240]"><Plus className="h-3.5 w-3.5 text-[#F3ACA6]" /> Add a garment</button>
            </div>
          )}
        </div>

        <div className="dashboard-panel xl:col-span-5">
          <div>
            <p className="dashboard-eyebrow">Wardrobe statistics</p>
            <h2 className="mt-2 font-serif-editorial text-3xl text-[#2D2626]">Your collection, in color</h2>
            <p className="mt-1 text-sm text-[#6E615F]">A live view of pieces by category.</p>
          </div>
          {loading ? (
            <div className="skeleton-shimmer mt-6 h-40 rounded-2xl" />
          ) : categories.length ? (
            <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
              <div className="dashboard-donut" style={{ "--donut-fill": `conic-gradient(${chartStops.join(", ")})` }} role="img" aria-label={`Wardrobe distribution across ${categories.length} categories`}>
                <div className="dashboard-donut-center"><span className="font-serif-editorial text-3xl text-[#2D2626]">{wardrobeCount}</span><span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#8A7C79]">pieces</span></div>
              </div>
              <ul className="grid w-full grid-cols-1 gap-2">
                {categories.slice(0, 5).map(([category, count], index) => (
                  <li key={category} className="flex items-center justify-between gap-3 rounded-xl bg-[#F7F1E4]/80 px-3 py-2 text-xs">
                    <span className="flex min-w-0 items-center gap-2 text-[#4E4240]"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }} /><span className="truncate">{category}</span></span>
                    <span className="font-semibold tabular-nums text-[#2D2626]">{count} <span className="font-normal text-[#8A7C79]">· {Math.round((count / wardrobeCount) * 100)}%</span></span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mt-6 flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-[#DADDE2] bg-[#F7F1E4]/70 text-center">
              <Palette className="h-7 w-7 text-[#D98286]" />
              <p className="mt-3 font-serif-editorial text-lg text-[#2D2626]">Your palette is taking shape.</p>
              <p className="mt-1 text-xs text-[#6E615F]">Add wardrobe pieces to see category balance.</p>
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="dashboard-actions lg:col-span-7">
          <div className="flex items-end justify-between gap-3">
            <div><p className="dashboard-eyebrow">Make it yours</p><h2 className="mt-2 font-serif-editorial text-2xl text-[#2D2626]">A few thoughtful next steps</h2></div>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            <button type="button" onClick={onAddClothes || onOpenWardrobe} className="dashboard-action"><Plus className="h-4 w-4 text-[#D98286]" /><span>Add garment</span><ArrowRight className="ml-auto h-3.5 w-3.5 text-[#8A7C79]" /></button>
            <button type="button" onClick={onOpenStyleProfile} className="dashboard-action"><Palette className="h-4 w-4 text-[#D98286]" /><span>Edit style profile</span><ArrowRight className="ml-auto h-3.5 w-3.5 text-[#8A7C79]" /></button>
            <button type="button" onClick={onOpenRecommendations} className="dashboard-action"><Sparkles className="h-4 w-4 text-[#D98286]" /><span>AI outfit studio</span><ArrowRight className="ml-auto h-3.5 w-3.5 text-[#8A7C79]" /></button>
          </div>
        </div>
        <div className="dashboard-note lg:col-span-5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#2D2626]">A note on getting dressed</span>
          <p className="mt-3 font-serif-editorial text-2xl leading-snug text-[#2D2626]">“Style is a way to say who you are without having to speak.”</p>
          <span className="mt-4 block text-xs text-[#6E615F]">Let your own pieces do the talking.</span>
        </div>
      </section>
    </div>
  );
}
