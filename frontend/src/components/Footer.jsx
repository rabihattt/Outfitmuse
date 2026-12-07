import { ArrowUpRight, Mail, MapPin } from "lucide-react";

export default function Footer({ onNavigate, variant = "full" }) {
  const currentYear = new Date().getFullYear();

  if (variant === "minimal") {
    return (
      <footer className="w-full border-t border-[#DADDE2] bg-[#F8EFDA]/80 backdrop-blur-xs py-6 px-6 text-xs text-[#6E615F]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full gradient-pastel-rose text-[10px] font-semibold text-white shadow-2xs">
              OM
            </span>
            <span className="font-serif-editorial text-sm font-semibold tracking-[0.16em] text-[#2D2626]">
              OUTFITMUSE
            </span>
          </div>
          <p className="text-[11px] text-[#6E615F]">
            © {currentYear} OutfitMuse. Curated Fashion Intelligence.
          </p>
          <div className="flex items-center gap-4 text-[11px] text-[#6E615F]">
            <span>Paris</span>
            <span className="text-[#D98286]">•</span>
            <span>Milan</span>
            <span className="text-[#D98286]">•</span>
            <span>New York</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full border-t border-[#DADDE2] bg-[#F8EFDA]/80 backdrop-blur-xs pt-14 pb-9 text-[#2D2626]">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full gradient-pastel-rose text-xs font-semibold text-white shadow-xs">
                OM
              </span>
              <span className="font-serif-editorial text-2xl font-semibold tracking-[0.14em] text-[#2D2626]">
                OUTFITMUSE
              </span>
            </div>

            <p className="max-w-sm text-xs leading-relaxed text-[#6E615F]">
              An editorial digital wardrobe and AI styling atelier aligning personal silhouettes with real-time climate.
            </p>

            <div className="inline-flex items-center gap-2 rounded-full border border-[#D98286]/35 bg-[#F2C5C7]/45 px-3.5 py-1 text-[11px] font-semibold text-[#2D2626]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D98286] animate-pulse" />
              <span>Style Engine Online</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-serif-editorial text-base font-semibold text-[#2D2626]">
              Atelier
            </h4>
            <ul className="space-y-2 text-xs text-[#6E615F]">
              {[
                { label: "Dashboard", page: "userDashboard" },
                { label: "Digital Wardrobe", page: "wardrobe" },
                { label: "AI Styling", page: "recommendations" },
                { label: "Style Profile", page: "styleProfile" },
              ].map((link) => (
                <li key={link.page}>
                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate(link.page)}
                    className="group inline-flex items-center gap-1.5 transition hover:text-[#D98286]"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-3 w-3 text-[#D98286] opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Pillars */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-serif-editorial text-base font-semibold text-[#2D2626]">
              Craft
            </h4>
            <ul className="space-y-2 text-xs text-[#6E615F]">
              <li>Capsule Curation</li>
              <li>Weather Harmony</li>
              <li>Color Psychology</li>
              <li>Fit Geometry</li>
            </ul>
          </div>

          {/* Concierge */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="font-serif-editorial text-base font-semibold text-[#2D2626]">
              Salon
            </h4>
            <div className="space-y-2.5 text-xs text-[#6E615F]">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#D98286]" />
                <span className="truncate">concierge@outfitmuse.style</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F3ACA6]" />
                <span>Paris • Milan • NYC</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#DADDE2] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#6E615F]">
          <p>© {currentYear} OutfitMuse Inc. All rights reserved.</p>
          <span className="font-serif-display italic text-sm text-[#D98286]">
            Less clutter, intentional silhouette.
          </span>
        </div>
      </div>
    </footer>
  );
}
