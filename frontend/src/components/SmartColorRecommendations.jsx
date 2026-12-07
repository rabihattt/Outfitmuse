import { useEffect, useState } from "react";
import { ArrowRight, RefreshCw, Sparkles } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function SmartColorRecommendations({ onOpenRecommendations }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRecommendations = async () => {
    try {
      const token = sessionStorage.getItem("token");
      const response = await fetch(`${API_URL}/color-recommendations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || "Could not load color matches.");
      setError("");
      setData(body);
    } catch (err) {
      setError(err.message || "Could not load color matches. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { queueMicrotask(() => { loadRecommendations(); }); }, []);

  const matches = data?.recommendations || [];
  const best = matches[0];

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-[#E7D9D2] bg-gradient-to-br from-[#FFFDF8] via-white to-[#F9EFEB] shadow-[0_18px_50px_-38px_rgba(45,38,38,0.4)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEE8E2] px-5 py-5 sm:px-7">
        <div>
          <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B25B60]"><Sparkles className="h-3.5 w-3.5" /> Smart color edit</span>
          <h2 className="mt-2 font-serif-editorial text-2xl text-[#2D2626] sm:text-3xl">Your best color pairings</h2>
          <p className="mt-1 text-xs text-[#6E615F]">Matched from the colors and pieces already in your wardrobe.</p>
        </div>
        <button type="button" onClick={() => { setLoading(true); loadRecommendations(); }} disabled={loading} aria-label="Refresh color recommendations" className="inline-flex items-center gap-2 rounded-full border border-[#DADDE2] bg-white px-3.5 py-2 text-xs font-semibold text-[#4E4240] transition hover:border-[#D98286] disabled:opacity-60">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <div className="p-5 sm:p-7">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2"><div className="skeleton-shimmer h-56 rounded-2xl" /><div className="skeleton-shimmer h-56 rounded-2xl" /></div>
        ) : error ? (
          <div className="rounded-2xl border border-[#D98286]/30 bg-[#F2C5C7]/20 p-5 text-sm text-[#8E4F52]" role="alert">
            <p>{error}</p><button type="button" onClick={() => { setLoading(true); loadRecommendations(); }} className="mt-3 font-semibold underline underline-offset-2">Try again</button>
          </div>
        ) : !best ? (
          <div className="rounded-2xl border border-dashed border-[#DADDE2] bg-white/70 px-5 py-8 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-[#D98286]" />
            <p className="mt-3 font-serif-editorial text-xl text-[#2D2626]">Your next pairing is taking shape.</p>
            <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-[#6E615F]">{data?.message || "Add at least one top and one bottom to get color recommendations."}</p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {matches.slice(0, 4).map((match, index) => (
              <article key={`${match.top.id}-${match.bottom.id}`} className={`overflow-hidden rounded-2xl border bg-white ${index === 0 ? "border-[#D98286]/55 shadow-[0_12px_30px_-22px_rgba(178,91,96,0.6)] ring-1 ring-[#D98286]/15" : "border-[#DADDE2]"}`}>
                {index === 0 && <div className="flex items-center gap-1.5 bg-[#F2C5C7]/40 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.17em] text-[#8E4F52]"><Sparkles className="h-3 w-3" /> Best match</div>}
                <div className="grid grid-cols-2 gap-2 p-3">
                  {[match.top, match.bottom].map((item, pieceIndex) => (
                    <div key={item.id} className="min-w-0 overflow-hidden rounded-xl bg-[#F7F1E4]">
                      {item.imageUrl ? <img src={item.imageUrl} alt={item.name} loading="lazy" className="aspect-[4/3] w-full object-cover" /> : <div className="aspect-[4/3]" />}
                      <div className="p-2.5"><p className="truncate text-xs font-semibold text-[#2D2626]">{item.name}</p><p className="mt-1 truncate text-[10px] text-[#6E615F]">{item.color} · {pieceIndex === 0 ? "Top" : "Bottom"}</p></div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-[#EEE8E2] px-4 py-3">
                  <span className="rounded-full bg-[#F7F1E4] px-3 py-1.5 text-[10px] font-semibold text-[#5B4D4A]">{match.category}</span>
                  <span className="font-serif-editorial text-xl font-semibold tabular-nums text-[#2D2626]">{match.score}<span className="ml-0.5 text-xs font-sans font-medium text-[#8A7C79]">/100</span></span>
                </div>
              </article>
            ))}
          </div>
        )}
        {best && onOpenRecommendations && <button type="button" onClick={onOpenRecommendations} className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#4E4240] transition hover:text-[#B25B60]">Explore the outfit studio <ArrowRight className="h-3.5 w-3.5" /></button>}
      </div>
    </section>
  );
}
