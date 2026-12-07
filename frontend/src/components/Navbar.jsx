import { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Shirt,
  LayoutDashboard,
  UserCheck,
  LogOut,
  Menu,
  X,
  Plus,
  ChevronDown,
  Heart,
  LifeBuoy,
  ClipboardList,
} from "lucide-react";

export default function Navbar({ activePage, onNavigate, onLogout, user, onAddClothes }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const navItems = [
    {
      id: "userDashboard",
      label: "Atelier",
      icon: LayoutDashboard,
    },
    {
      id: "wardrobe",
      label: "Wardrobe",
      icon: Shirt,
    },
    {
      id: "recommendations",
      label: "AI Styling",
      icon: Sparkles,
      badge: "AI",
    },
    {
      id: "looks",
      label: "Look Book",
      icon: Heart,
    },
    {
      id: "styleProfile",
      label: "Style Profile",
      icon: UserCheck,
    },
    { id: "feedback", label: "Help & Feedback", icon: LifeBuoy },
    { id: "reports", label: "My Reports", icon: ClipboardList },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#DADDE2]/90 bg-[#F7F1E4]/88 backdrop-blur-xl shadow-[0_6px_24px_-18px_rgba(45,38,38,0.12)] transition-all">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Brand Monogram */}
        <button
          type="button"
          onClick={() => onNavigate("userDashboard")}
          className="flex items-center gap-3 group text-left"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full gradient-pastel-rose text-xs font-semibold tracking-widest text-white shadow-[0_8px_20px_-8px_rgba(217,130,134,0.7)] transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
            OM
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#F7F1E4] bg-[#F2C5C7]" />
          </span>
          <div className="flex flex-col">
            <span className="font-serif-editorial text-xl sm:text-2xl font-semibold tracking-[0.14em] text-[#2D2626] transition-colors group-hover:text-[#B25B60]">
              OUTFITMUSE
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.26em] text-[#D98286] -mt-0.5">
              Personal Style Atelier
            </span>
          </div>
        </button>

        {/* Desktop Pill Navigation */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-1 rounded-full border border-[#DADDE2] bg-white/95 p-1 shadow-[0_8px_24px_-14px_rgba(45,38,38,0.16)]"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-all duration-300 ${
                  isActive
                    ? "bg-[#D98286] text-white shadow-[0_8px_18px_-6px_rgba(217,130,134,0.65)]"
                    : "text-[#4E4240] hover:bg-[#F8EFDA] hover:text-[#2D2626]"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 transition-transform duration-300 ${
                    isActive ? "text-[#F8EFDA] scale-105" : "text-[#D98286]"
                  }`}
                />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${
                      isActive
                        ? "bg-white/25 text-white"
                        : "bg-[#F2C5C7]/80 text-[#2D2626]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions & Profile Dropdown */}
        <div className="hidden lg:flex items-center gap-3">
          {onAddClothes && (
            <button
              type="button"
              onClick={onAddClothes}
              className="btn-secondary group flex items-center gap-1.5 rounded-full px-4 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5 text-[#2D2626] transition-transform duration-300 group-hover:rotate-90" />
              <span>Add Piece</span>
            </button>
          )}

          <div ref={dropdownRef} className="relative pl-3 border-l border-[#DADDE2]">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 rounded-full border border-[#DADDE2] bg-white py-1 pl-1.5 pr-3 shadow-2xs transition-all duration-200 hover:border-[#D98286] hover:bg-[#FCF9F2]"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#F2C5C7] to-[#F3ACA6]/75 text-xs font-bold text-[#2D2626] ring-1 ring-[#D98286]/20">
                {user?.name ? user.name.charAt(0).toUpperCase() : "M"}
              </div>
              <div className="hidden xl:flex flex-col text-left">
                <span className="text-xs font-semibold text-[#2D2626] line-clamp-1 max-w-[110px]">
                  {user?.name || "Muse Member"}
                </span>
                <span className="text-[10px] font-medium text-[#6E615F]">
                  Curator
                </span>
              </div>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#6E615F] transition-transform duration-200 ${
                  profileMenuOpen ? "rotate-180 text-[#D98286]" : ""
                }`}
              />
            </button>

            {/* Smooth Animated Dropdown Menu */}
            {profileMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2.5 w-60 origin-top-right rounded-2xl border border-[#DADDE2] bg-white p-2 shadow-[0_24px_56px_-18px_rgba(45,38,38,0.22)] animate-scale-in"
              >
                <div className="rounded-xl bg-[#F8EFDA]/75 px-3 py-2.5 mb-1.5 border border-[#DADDE2]/70">
                  <p className="text-xs font-semibold text-[#2D2626] truncate">
                    {user?.name || "Muse Member"}
                  </p>
                  <p className="text-[11px] text-[#6E615F] truncate">
                    {user?.email || "member@outfitmuse.style"}
                  </p>
                </div>

                <div className="space-y-0.5">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          onNavigate(item.id);
                          setProfileMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                          isActive
                            ? "bg-[#F2C5C7]/45 text-[#2D2626] font-semibold"
                            : "text-[#4E4240] hover:bg-[#F7F1E4] hover:text-[#2D2626]"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-3.5 w-3.5 text-[#D98286]" />
                          <span>{item.label}</span>
                        </span>
                        {item.badge && (
                          <span className="rounded-full bg-[#F2C5C7] px-1.5 py-0.5 text-[9px] font-bold text-[#2D2626]">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="my-1.5 h-px bg-[#DADDE2]" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#B25B60] transition hover:bg-[#F2C5C7]/35"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DADDE2] bg-white text-[#2D2626] shadow-2xs transition hover:border-[#D98286] active:scale-95"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-[#2D2626]/40 backdrop-blur-xs animate-fade-in"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="fixed right-0 top-0 bottom-0 w-80 max-w-[85vw] border-l border-[#DADDE2] bg-[#F7F1E4] p-6 shadow-2xl flex flex-col justify-between animate-slide-in-right">
            <div>
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#DADDE2]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F2C5C7] to-[#F3ACA6]/75 text-sm font-bold text-[#2D2626] ring-1 ring-[#D98286]/20">
                    {user?.name ? user.name.charAt(0).toUpperCase() : "M"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2D2626] truncate">
                      {user?.name || "Muse Member"}
                    </p>
                    <p className="text-xs text-[#6E615F] truncate">
                      {user?.email || "member@outfitmuse.style"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DADDE2] bg-white text-[#4E4240] transition hover:border-[#D98286]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                        isActive
                          ? "bg-[#D98286] text-white shadow-sm"
                          : "bg-white/85 text-[#2D2626] border border-[#DADDE2]/80 hover:bg-[#F8EFDA]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          className={`h-4 w-4 ${
                            isActive ? "text-[#F8EFDA]" : "text-[#D98286]"
                          }`}
                        />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            isActive
                              ? "bg-white/25 text-white"
                              : "bg-[#F2C5C7] text-[#2D2626]"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}

                {onAddClothes && (
                  <button
                    type="button"
                    onClick={() => {
                      onAddClothes();
                      setMobileMenuOpen(false);
                    }}
                    className="btn-secondary mt-3 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm"
                  >
                    <Plus className="h-4 w-4 text-[#2D2626]" />
                    <span>Add Piece</span>
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onLogout();
                setMobileMenuOpen(false);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#D98286]/40 bg-white px-4 py-3 text-sm font-semibold text-[#B25B60] transition hover:bg-[#F2C5C7]/40"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </aside>
        </div>
      )}
    </header>
  );
}
