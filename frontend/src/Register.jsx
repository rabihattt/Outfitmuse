import { useState } from "react";
import REGISTER_IMAGE from "./assets/register.png";
import { Eye, EyeOff, Sparkles, ArrowRight, Check } from "lucide-react";
import { GoogleIcon, AppleIcon } from "./Icons";
import Footer from "./components/Footer";

export default function Register({ onSwitch }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({
      ...f,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration encountered an issue");
      }

      alert("Welcome to OutfitMuse! Your account has been registered. Please sign in.");

      setForm({
        name: "",
        email: "",
        password: "",
        confirm: "",
      });

      onSwitch();
    } catch (err) {
      setError(err.message || "Something went wrong during registration.");
    } finally {
      setLoading(false);
    }
  };

  const passwordLongEnough = form.password.length >= 8;
  const passwordsMatch = form.confirm.length > 0 && form.password === form.confirm;

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F1E4] text-[#2D2626]">
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Left Editorial Visual */}
        <div className="relative hidden lg:flex lg:w-1/2 overflow-hidden bg-[#F8EFDA] border-r border-[#DADDE2]">
          <img
            src={REGISTER_IMAGE}
            alt="OutfitMuse Editorial Collection"
            className="absolute inset-0 h-full w-full object-cover scale-105 transition-transform duration-1000 hover:scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2D2626]/80 via-[#2D2626]/25 to-[#F7F1E4]/20" />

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
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F2C5C7]/50 bg-[#F7F1E4]/90 backdrop-blur-md px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2D2626]">
                <Sparkles className="h-3.5 w-3.5 text-[#D98286]" />
                Curated Atelier Membership
              </span>
              <h2 className="font-serif-editorial text-4xl lg:text-5xl font-semibold leading-tight text-[#F7F1E4]">
                Define your signature silhouette.
              </h2>
              <p className="text-xs leading-relaxed text-[#F8EFDA]/95">
                Capsule organization, fit geometry, and real-time weather styling in one tranquil space.
              </p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2 lg:px-16 atelier-grid-bg">
          <div className="relative overflow-hidden w-full max-w-[440px] rounded-3xl border border-[#DADDE2] bg-white p-7 sm:p-10 shadow-[0_28px_64px_-24px_rgba(45,38,38,0.18)] animate-fade-in">
            <div className="absolute inset-x-0 top-0 h-1 gradient-pastel-rose" />
            <div className="space-y-1.5 mb-7">
              <div className="flex items-center gap-2.5 lg:hidden mb-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full gradient-pastel-rose text-xs font-bold text-white">
                  OM
                </span>
                <span className="font-serif-editorial text-lg font-semibold tracking-[0.14em] text-[#2D2626]">
                  OUTFITMUSE
                </span>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D98286]">
                Create Account
              </span>
              <h1 className="font-serif-editorial text-3xl font-semibold text-[#2D2626]">
                Begin Your Style Journey
              </h1>
              <p className="text-xs text-[#6E615F]">
                Build your personal wardrobe profile in seconds.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D2626]"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Elena Vance"
                  className="input-luxury h-11 w-full rounded-xl px-4 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D2626]"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className="input-luxury h-11 w-full rounded-xl px-4 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D2626]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="8+ characters"
                    className="input-luxury h-11 w-full rounded-xl px-4 pr-12 text-sm"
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

              <div>
                <label
                  htmlFor="confirm"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2D2626]"
                >
                  Confirm Password
                </label>
                <input
                  id="confirm"
                  name="confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={form.confirm}
                  onChange={handleChange}
                  placeholder="Repeat password"
                  className="input-luxury h-11 w-full rounded-xl px-4 text-sm"
                />
              </div>

              {/* Live Validation Indicators */}
              {(form.password.length > 0 || form.confirm.length > 0) && (
                <div className="flex items-center gap-4 text-[11px] pt-0.5">
                  <span
                    className={`inline-flex items-center gap-1 transition-colors ${
                      passwordLongEnough ? "text-[#D98286] font-semibold" : "text-[#8A7C79]"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    8+ characters
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 transition-colors ${
                      passwordsMatch ? "text-[#D98286] font-semibold" : "text-[#8A7C79]"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    Match
                  </span>
                </div>
              )}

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
                <span>{loading ? "Creating Account..." : "Create Account"}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </form>

            <div className="my-5 flex items-center gap-4">
              <span className="h-px flex-1 bg-[#DADDE2]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A7C79]">
                or
              </span>
              <span className="h-px flex-1 bg-[#DADDE2]" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setNotice("Google SSO ready for quick onboarding.")}
                className="btn-outline-ivory flex h-11 items-center justify-center gap-2 rounded-full text-xs"
              >
                <GoogleIcon />
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => setNotice("Apple ID ready for quick onboarding.")}
                className="btn-outline-ivory flex h-11 items-center justify-center gap-2 rounded-full text-xs"
              >
                <AppleIcon />
                <span>Apple</span>
              </button>
            </div>

            <p className="mt-6 text-center text-xs text-[#6E615F]">
              Already a member?{" "}
              <button
                type="button"
                onClick={onSwitch}
                className="font-semibold text-[#2D2626] underline decoration-[#D98286] underline-offset-4 transition hover:text-[#D98286]"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>

      <Footer variant="minimal" />
    </div>
  );
}
