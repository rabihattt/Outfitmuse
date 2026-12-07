import { useState } from "react";
import HERO_IMAGE from "./assets/hero.png";
import CAPSULE_IMAGE from "./assets/editorial-capsule.jpg";
import REGISTER_IMAGE from "./assets/register.png";
import {
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CloudSun,
  Shirt,
  Layers,
  Check,
} from "lucide-react";
import { GoogleIcon, AppleIcon } from "./Icons";
import Footer from "./components/Footer";
import { RevealSection } from "./components/MotionPrimitives";

export default function Login({ onSwitch, onLogin, onAdminLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [activeLook, setActiveLook] = useState(0);

  const lookPreviews = [
    {
      image: HERO_IMAGE,
      tag: "Look 01",
      title: "Ivory & Rose Tailoring",
      match: "98% Match",
    },
    {
      image: CAPSULE_IMAGE,
      tag: "Look 02",
      title: "Curated Pastel Capsule",
      match: "96% Match",
    },
    {
      image: REGISTER_IMAGE,
      tag: "Look 03",
      title: "Structured Atelier Coat",
      match: "95% Match",
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid credentials provided");
      }

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));

      onLogin(data.user);
    } catch (err) {
      setError(err.message || "Unable to sign in. Please verify your connection.");
    } finally {
      setLoading(false);
    }
  };

  const scrollToSignIn = () => {
    const el = document.getElementById("signin-panel");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById("email")?.focus();
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F1E4] text-[#2D2626] atelier-grid-bg">
      {/* Editorial Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DADDE2]/90 bg-[#F7F1E4]/88 backdrop-blur-xl shadow-[0_6px_24px_-18px_rgba(45,38,38,0.12)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-12">
          <div className="flex items-center gap-3">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full gradient-pastel-rose text-xs font-semibold tracking-widest text-white shadow-[0_8px_18px_-6px_rgba(217,130,134,0.65)]">
              OM
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#F7F1E4] bg-[#F2C5C7]" />
            </span>
            <div>
              <span className="font-serif-editorial text-xl font-semibold tracking-[0.15em] text-[#2D2626]">
                OUTFITMUSE
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wide text-[#6E615F]">
            <a href="#atelier-pillars" className="relative py-1 transition hover:text-[#D98286] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#D98286] after:transition-all hover:after:w-full">
              The Atelier
            </a>
            <a href="#editorial-lookbook" className="relative py-1 transition hover:text-[#D98286] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#D98286] after:transition-all hover:after:w-full">
              Lookbook
            </a>
            <button
              type="button"
              onClick={scrollToSignIn}
              className="relative py-1 transition hover:text-[#D98286] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#D98286] after:transition-all hover:after:w-full"
            >
              Sign In
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSwitch}
              className="btn-primary rounded-full px-5 py-2 text-xs"
            >
              Join Atelier
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Editorial Hero & Sign-In */}
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-6 lg:px-12 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: High-Fashion Editorial Hero */}
            <div className="lg:col-span-7 space-y-8 animate-fade-in">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D98286]/35 bg-[#F2C5C7]/45 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2D2626]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D98286]" />
                  <span>AI Personal Stylist</span>
                </div>

                <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold leading-[1.06] tracking-tight text-[#2D2626]">
                  Dress with quiet{" "}
                  <span className="italic font-normal text-[#D98286]">intention</span>, every morning.
                </h1>

                <p className="max-w-lg text-sm leading-relaxed text-[#6E615F]">
                  Digitize your closet, align with live weather, and unlock tailored capsule pairings curated to your silhouette.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onSwitch}
                    className="btn-primary group inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs tracking-wide"
                  >
                    <span>Begin Curating</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                  <button
                    type="button"
                    onClick={scrollToSignIn}
                    className="btn-secondary inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs"
                  >
                    <span>Member Sign In</span>
                  </button>
                </div>
              </div>

              {/* Interactive Editorial Collage Composition */}
              <div className="relative grid grid-cols-12 gap-4 items-end">
                <div className="col-span-7 relative overflow-hidden rounded-3xl border border-[#DADDE2] bg-[#F8EFDA] aspect-[4/5] shadow-[0_24px_48px_-22px_rgba(45,38,38,0.24)] ring-1 ring-white/60 group">
                  <img
                    key={lookPreviews[activeLook].tag}
                    src={lookPreviews[activeLook].image}
                    alt={lookPreviews[activeLook].title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 animate-fade-in"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2D2626]/70 via-[#2D2626]/10 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 text-[#F7F1E4]">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F2C5C7]">
                        {lookPreviews[activeLook].tag}
                      </p>
                      <p className="font-serif-editorial text-lg font-medium">
                        {lookPreviews[activeLook].title}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#F7F1E4]/95 px-2.5 py-1 text-[10px] font-semibold text-[#2D2626] shadow-xs">
                      {lookPreviews[activeLook].match}
                    </span>
                  </div>
                </div>

                <div className="col-span-5 space-y-4">
                  <div className="grid grid-cols-2 gap-2.5">
                    {lookPreviews.slice(1).map((look, idx) => {
                      const targetIndex = idx + 1;
                      const isActive = activeLook === targetIndex;
                      return (
                        <button
                          key={look.tag}
                          type="button"
                          onClick={() => setActiveLook(isActive ? 0 : targetIndex)}
                          className={`relative overflow-hidden rounded-2xl border aspect-[3/4] text-left transition-all duration-300 group ${
                            isActive
                              ? "border-[#D98286] ring-2 ring-[#F2C5C7] shadow-md -translate-y-0.5"
                              : "border-[#DADDE2] bg-white hover:border-[#F3ACA6] hover:-translate-y-0.5"
                          }`}
                          aria-label={`Preview ${look.title}`}
                        >
                          <img
                            src={look.image}
                            alt={look.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#2D2626]/60 via-transparent to-transparent" />
                          <span className="absolute bottom-2 left-2 rounded-full bg-white/92 px-2 py-0.5 text-[9px] font-semibold text-[#2D2626]">
                            {look.tag}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Context Micro-Card */}
                  <div className="rounded-2xl border border-[#DADDE2] bg-[#FCF9F2]/95 p-4 shadow-[0_14px_30px_-18px_rgba(45,38,38,0.18)] backdrop-blur-md">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E615F]">
                      <span className="flex items-center gap-1.5">
                        <CloudSun className="h-3.5 w-3.5 text-[#D98286]" />
                        Paris • 19°C
                      </span>
                      <span className="h-2 w-2 rounded-full bg-[#D98286] animate-pulse" />
                    </div>
                    <p className="mt-1.5 font-serif-editorial text-base font-semibold text-[#2D2626]">
                      Trench &amp; Silk Harmony
                    </p>
                    <div className="mt-2.5 flex items-center gap-1.5">
                      {["#F7F1E4", "#F8EFDA", "#F2C5C7", "#F3ACA6", "#D98286", "#DADDE2"].map(
                        (hex) => (
                          <span
                            key={hex}
                            className="h-3.5 w-3.5 rounded-full border border-[#DADDE2] transition-transform hover:scale-125"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Sign In Atelier Card */}
            <div id="signin-panel" className="lg:col-span-5 animate-slide-up">
              <div className="relative overflow-hidden rounded-3xl border border-[#DADDE2] bg-white p-7 sm:p-10 shadow-[0_28px_64px_-24px_rgba(45,38,38,0.18)]">
                <div className="absolute inset-x-0 top-0 h-1 gradient-pastel-rose" />
                <div className="space-y-1.5 mb-7">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D98286]">
                    Member Access
                  </span>
                  <h2 className="font-serif-editorial text-3xl font-semibold text-[#2D2626]">
                    Welcome Back
                  </h2>
                  <p className="text-xs text-[#6E615F]">
                    Sign in to enter your digital wardrobe.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D2626]"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="input-luxury h-12 w-full rounded-xl px-4 text-sm"
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="password"
                        className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D2626]"
                      >
                        Password
                      </label>
                      <a
                        href="#forgot"
                        onClick={(e) => {
                          e.preventDefault();
                          setNotice("Password assistance: contact concierge@outfitmuse.style");
                        }}
                        className="text-[11px] font-semibold text-[#D98286] transition hover:text-[#B25B60]"
                      >
                        Forgot?
                      </a>
                    </div>

                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="input-luxury h-12 w-full rounded-xl px-4 pr-12 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6E615F] transition hover:text-[#D98286]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-[#D98286]" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {notice && (
                    <div className="rounded-xl border border-[#DADDE2] bg-[#F8EFDA] p-3 text-xs font-medium text-[#2D2626] animate-fade-in">
                      {notice}
                    </div>
                  )}

                  {error && (
                    <div className="rounded-xl border border-[#D98286] bg-[#F2C5C7]/45 p-3 text-xs font-medium text-[#2D2626] animate-fade-in">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary group mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full text-xs uppercase tracking-[0.14em] disabled:opacity-60"
                  >
                    <span>{loading ? "Signing In..." : "Enter Dressing Room"}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </form>

                {/* Divider */}
                <div className="my-6 flex items-center gap-4">
                  <span className="h-px flex-1 bg-[#DADDE2]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A7C79]">
                    or
                  </span>
                  <span className="h-px flex-1 bg-[#DADDE2]" />
                </div>

                {/* Social SSO */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setNotice("Google Single Sign-On is configured for enterprise & personal accounts.")
                    }
                    className="btn-outline-ivory flex h-11 items-center justify-center gap-2 rounded-full text-xs"
                  >
                    <GoogleIcon />
                    <span>Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setNotice("Apple ID Sign-In is available for iOS & Web clients.")
                    }
                    className="btn-outline-ivory flex h-11 items-center justify-center gap-2 rounded-full text-xs"
                  >
                    <AppleIcon />
                    <span>Apple</span>
                  </button>
                </div>

                {/* Switch to Register */}
                <p className="mt-6 text-center text-xs text-[#6E615F]">
                  New here?{" "}
                  <button
                    type="button"
                    onClick={onSwitch}
                    className="font-semibold text-[#2D2626] underline decoration-[#D98286] underline-offset-4 transition hover:text-[#D98286]"
                  >
                    Create curated account
                  </button>
                </p>

                {/* Admin Gateway */}
                <div className="mt-5 pt-4 border-t border-[#DADDE2]/70 text-center">
                  <button
                    type="button"
                    onClick={onAdminLogin}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6E615F] transition hover:text-[#D98286]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#D98286]" />
                    <span>Administrative Portal</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Minimal Editorial Pillars */}
        <section
          id="atelier-pillars"
          className="border-t border-[#DADDE2] bg-[#F8EFDA]/75 py-14 lg:py-18"
        >
          <RevealSection className="mx-auto max-w-7xl px-6 lg:px-12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D98286]">
                  Three Pillars
                </span>
                <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#2D2626] mt-1">
                  Your Wardrobe, Elevated
                </h2>
              </div>
              <p className="text-xs text-[#6E615F] max-w-xs">
                Built on real wardrobe inventory, climate signals, and your personal style profile.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Shirt,
                  tag: "01",
                  title: "Digital Closet",
                  line: "Visual catalog sorted by category, tone, and season.",
                  accent: "bg-[#F2C5C7]/60 text-[#2D2626]",
                },
                {
                  icon: Layers,
                  tag: "02",
                  title: "AI Outfit Synthesis",
                  line: "Tailored combinations ranked for silhouette and fit.",
                  accent: "bg-[#F8EFDA] text-[#D98286]",
                },
                {
                  icon: CloudSun,
                  tag: "03",
                  title: "Climate Sync",
                  line: "Real-time temperature, rain, and breeze adaptation.",
                  accent: "bg-[#DADDE2]/70 text-[#2D2626]",
                },
              ].map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.tag}
                    className="editorial-card rounded-3xl p-7 flex flex-col justify-between gap-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${pillar.accent}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-serif-display text-2xl italic text-[#D98286]">
                        {pillar.tag}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#6E615F]">
                        {pillar.line}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </RevealSection>
        </section>

        {/* Editorial Lookbook Preview */}
        <section id="editorial-lookbook" className="py-14 lg:py-18">
          <RevealSection className="mx-auto max-w-7xl px-6 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl border border-[#DADDE2] bg-white p-6 sm:p-10 shadow-[0_20px_50px_-28px_rgba(45,38,38,0.18)]">
              <div className="lg:col-span-5 space-y-5">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#F2C5C7]/55 px-3 py-1 text-[11px] font-semibold text-[#2D2626]">
                  <Check className="h-3 w-3 text-[#D98286]" />
                  Personalized Style Blueprint
                </span>
                <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#2D2626] leading-tight">
                  From closet pieces to runway-ready looks.
                </h2>
                <p className="text-xs leading-relaxed text-[#6E615F]">
                  Complete a quick 10-step aesthetic profile, upload your garments, and receive weather-grounded daily pairings.
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onSwitch}
                    className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs"
                  >
                    <span>Create Account</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={scrollToSignIn}
                    className="btn-outline-ivory rounded-full px-5 py-3 text-xs"
                  >
                    Sign In
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 gap-4">
                <div className="overflow-hidden rounded-2xl border border-[#DADDE2] aspect-[4/5] group">
                  <img
                    src={CAPSULE_IMAGE}
                    alt="Capsule Rack"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#DADDE2] aspect-[4/5] group">
                  <img
                    src={REGISTER_IMAGE}
                    alt="Tailored Outerwear"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </RevealSection>
        </section>
      </main>

      <Footer variant="minimal" />
    </div>
  );
}
