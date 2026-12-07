import { useState } from "react";
import HERO_IMAGE from "./assets/hero.png";
import { Eye, EyeOff, ShieldCheck, ArrowLeft, ArrowRight, Lock } from "lucide-react";
import Footer from "./components/Footer";

export default function AdminLogin({ onBack, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/admin/login", {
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
        throw new Error(data.message || "Admin authorization denied");
      }

      sessionStorage.setItem("adminToken", data.token);
      sessionStorage.setItem("admin", JSON.stringify(data.admin));

      onLogin(data.admin);
    } catch (err) {
      setError(err.message || "Administrative verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F1E4] text-[#2D2626]">
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Left Executive Visual */}
        <div className="relative hidden lg:flex lg:w-1/2 overflow-hidden bg-[#F8EFDA] border-r border-[#DADDE2]">
          <img
            src={HERO_IMAGE}
            alt="OutfitMuse Administration"
            className="absolute inset-0 h-full w-full object-cover opacity-55 grayscale scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2D2626]/85 via-[#2D2626]/55 to-[#2D2626]/40" />

          <div className="relative z-10 flex h-full w-full flex-col justify-between p-12 lg:p-16 text-[#F7F1E4]">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full gradient-pastel-rose text-xs font-bold text-white shadow-md">
                OM
              </span>
              <span className="font-serif-editorial text-2xl font-semibold tracking-[0.16em] text-[#F7F1E4]">
                OUTFITMUSE
              </span>
            </div>

            <div className="space-y-4 max-w-md">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F2C5C7]/45 bg-[#F7F1E4]/90 backdrop-blur-md px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2D2626]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#D98286]" />
                Executive Console
              </span>
              <h2 className="font-serif-editorial text-4xl lg:text-5xl font-semibold leading-tight text-[#F7F1E4]">
                Platform curation &amp; taxonomy command.
              </h2>
              <p className="text-xs leading-relaxed text-[#F8EFDA]/90">
                Monitor member onboarding, garment pipelines, and style system telemetry.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2 lg:px-16 atelier-grid-bg">
          <div className="relative overflow-hidden w-full max-w-[420px] rounded-3xl border border-[#DADDE2] bg-white p-7 sm:p-10 shadow-[0_28px_64px_-24px_rgba(45,38,38,0.18)] animate-fade-in">
            <div className="absolute inset-x-0 top-0 h-1 gradient-pastel-rose" />
            <div className="space-y-2 mb-7">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F2C5C7]/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2D2626]">
                <Lock className="h-3 w-3 text-[#D98286]" />
                <span>Restricted</span>
              </div>

              <h1 className="font-serif-editorial text-3xl font-semibold text-[#2D2626] pt-1">
                Administrator Sign In
              </h1>
              <p className="text-xs text-[#6E615F]">
                Authenticate with supervisory credentials.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D2626]"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@outfitmuse.style"
                  className="input-luxury h-12 w-full rounded-xl px-4 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D2626]"
                >
                  Security Keycode
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter keycode"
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
                <span>{loading ? "Verifying..." : "Access Console"}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-[#DADDE2]/70 text-center">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E615F] transition hover:text-[#D98286]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Return to Member Sign In</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer variant="minimal" />
    </div>
  );
}
