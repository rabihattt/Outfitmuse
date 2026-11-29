import { useState } from "react";
import {
  Users,
  Shirt,
  Layers,
  Activity,
  LogOut,
  Search,
  CheckCircle2,
  Clock,
  FolderTree,
  ShieldCheck,
} from "lucide-react";
import Footer from "./components/Footer";

export default function AdminDashboard({ admin, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [userSearch, setUserSearch] = useState("");

  const platformUsers = [
    { id: "usr-1", name: "Elena Vance", email: "elena@vance.com", profileCompleted: true, items: 14, joined: "Nov 14, 2026", status: "Active" },
    { id: "usr-2", name: "Marcus Chen", email: "marcus@chen.design", profileCompleted: true, items: 28, joined: "Nov 15, 2026", status: "Active" },
    { id: "usr-3", name: "Aria Montgomery", email: "aria@rosewood.co", profileCompleted: false, items: 4, joined: "Nov 17, 2026", status: "Pending Profile" },
    { id: "usr-4", name: "Julian Thorne", email: "j.thorne@atelier.fr", profileCompleted: true, items: 19, joined: "Nov 18, 2026", status: "Active" },
  ];

  const categoryMetrics = [
    { name: "Tops", count: 42, percentage: "32%", color: "#242323" },
    { name: "Bottoms", count: 31, percentage: "24%", color: "#A77B85" },
    { name: "Outerwear", count: 20, percentage: "15%", color: "#C98F91" },
    { name: "Dresses", count: 18, percentage: "14%", color: "#C5A46D" },
    { name: "Shoes & Bags", count: 19, percentage: "15%", color: "#A5AD98" },
  ];

  const activityFeed = [
    { id: 1, event: "Style profile finalized by Marcus Chen", time: "12 mins ago", type: "profile" },
    { id: 2, event: "Cloudinary upload verified: 'Cashmere Trench'", time: "42 mins ago", type: "upload" },
    { id: 3, event: "Outfit synthesis executed for 8 closets", time: "2 hours ago", type: "ai" },
    { id: 4, event: "New member registered: Elena Vance", time: "4 hours ago", type: "user" },
  ];

  const filteredUsers = platformUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F8F5F0] text-[#242323] atelier-grid-bg">
      {/* Executive Header */}
      <header className="sticky top-0 z-40 w-full border-b border-[#E5DBD0] bg-[#F8F5F0]/90 backdrop-blur-xl px-6 lg:px-12 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#242323] text-xs font-semibold tracking-widest text-[#F8F5F0]">
              OM
            </span>
            <div className="flex items-center gap-2.5">
              <span className="font-serif-editorial text-xl sm:text-2xl font-semibold tracking-[0.14em] text-[#242323]">
                OUTFITMUSE
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#242323] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#C5A46D]">
                <ShieldCheck className="h-3 w-3" />
                Admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-[#242323]">
                {admin?.name || "Platform Director"}
              </span>
              <span className="text-[10px] font-medium text-[#6C765E]">
                Supervisory Access
              </span>
            </div>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-full border border-[#D6C8B9] bg-white px-4 py-2 text-xs font-semibold text-[#242323] transition hover:border-[#C98F91] hover:bg-[#F6ECEC]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 lg:px-12 py-9 space-y-8 animate-fade-in">
        {/* Title & Tab Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E5DBD0]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6C765E]">
              Platform Operations
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323] mt-1">
              Welcome, {admin?.name || "Administrator"}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#E5DBD0] bg-white p-1 text-xs font-semibold shadow-2xs">
            {[
              { id: "overview", label: "Overview" },
              { id: "users", label: "Members" },
              { id: "taxonomy", label: "Taxonomy" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-2 transition-all ${
                  activeTab === tab.id
                    ? "bg-[#242323] text-[#F8F5F0] shadow-xs"
                    : "text-[#6B6562] hover:text-[#242323]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Executive KPI Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div className="luxury-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B6562]">
              <span>Members</span>
              <Users className="h-4 w-4 text-[#C98F91]" />
            </div>
            <div className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323]">
              128
            </div>
            <span className="mt-1 inline-block text-[11px] font-medium text-[#6C765E]">
              +14% this month
            </span>
          </div>

          <div className="luxury-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B6562]">
              <span>Garments</span>
              <Shirt className="h-4 w-4 text-[#A5AD98]" />
            </div>
            <div className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323]">
              1,492
            </div>
            <span className="mt-1 inline-block text-[11px] font-medium text-[#6B6562]">
              Media synced
            </span>
          </div>

          <div className="luxury-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B6562]">
              <span>Profiles</span>
              <Layers className="h-4 w-4 text-[#C5A46D]" />
            </div>
            <div className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323]">
              94%
            </div>
            <span className="mt-1 inline-block text-[11px] font-medium text-[#6C765E]">
              Completion rate
            </span>
          </div>

          <div className="luxury-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B6562]">
              <span>API Health</span>
              <Activity className="h-4 w-4 text-[#242323]" />
            </div>
            <div className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323]">
              99.98%
            </div>
            <span className="mt-1 inline-block text-[11px] font-medium text-[#6C765E]">
              All systems operational
            </span>
          </div>
        </section>

        {/* Tab 1: Overview */}
        {activeTab === "overview" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-7 animate-fade-in">
            <div className="lg:col-span-2 rounded-3xl border border-[#E5DBD0] bg-white p-6 sm:p-7 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5DBD0]">
                <div>
                  <h3 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
                    Category Distribution
                  </h3>
                  <p className="text-xs text-[#6B6562]">
                    Cataloged garments across active closets
                  </p>
                </div>
                <FolderTree className="h-5 w-5 text-[#6C765E]" />
              </div>

              {/* Segmented Stacked Composition Bar */}
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#F2ECE4]">
                {categoryMetrics.map((cat) => (
                  <div
                    key={cat.name}
                    style={{ width: cat.percentage, backgroundColor: cat.color }}
                    title={`${cat.name}: ${cat.percentage}`}
                  />
                ))}
              </div>

              <div className="space-y-4">
                {categoryMetrics.map((cat) => (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="flex items-center gap-2 text-[#242323]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </span>
                      <span className="text-[#6B6562]">
                        {cat.count} ({cat.percentage})
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F2ECE4]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: cat.percentage, backgroundColor: cat.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#E5DBD0] bg-white p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5DBD0]">
                <h3 className="font-serif-editorial text-xl font-semibold text-[#242323]">
                  Activity Stream
                </h3>
                <Clock className="h-4 w-4 text-[#C98F91]" />
              </div>

              <div className="space-y-4">
                {activityFeed.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 text-xs pb-3.5 border-b border-[#F2ECE4] last:border-0 last:pb-0"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF2EC] text-[#6C765E]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <p className="font-medium text-[#242323] leading-snug">{act.event}</p>
                      <span className="text-[10px] text-[#6B6562]">{act.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Tab 2: Users */}
        {activeTab === "users" && (
          <section className="rounded-3xl border border-[#E5DBD0] bg-white p-6 sm:p-7 shadow-xs space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5DBD0]">
              <div>
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
                  Members Directory
                </h3>
                <p className="text-xs text-[#6B6562]">
                  Onboarding status and wardrobe volume
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A938E]" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Filter members..."
                  className="h-10 w-full rounded-full border border-[#D6C8B9] bg-[#FDFBF8] pl-10 pr-4 text-xs text-[#242323] outline-none focus:border-[#242323] focus:bg-white"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5DBD0] text-[#6B6562] uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Member</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Style Profile</th>
                    <th className="py-3 px-4">Pieces</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE4]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FDFBF8] transition">
                      <td className="py-3.5 px-4 font-semibold text-[#242323]">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8DED3] text-[10px] font-bold text-[#242323]">
                            {u.name.charAt(0)}
                          </span>
                          <span>{u.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#6B6562]">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            u.profileCompleted
                              ? "bg-[#EFF2EC] text-[#6C765E]"
                              : "bg-[#F6ECEC] text-[#A77B85]"
                          }`}
                        >
                          {u.profileCompleted ? "Completed ✓" : "Pending"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#242323]">
                        {u.items}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B6562]">{u.joined}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block rounded-full bg-[#F2ECE4] px-2.5 py-0.5 text-[10px] font-semibold text-[#242323]">
                          {u.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 3: Taxonomy */}
        {activeTab === "taxonomy" && (
          <section className="rounded-3xl border border-[#E5DBD0] bg-white p-6 sm:p-7 shadow-xs space-y-6 animate-fade-in">
            <div className="pb-4 border-b border-[#E5DBD0]">
              <h3 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
                Apparel Taxonomy
              </h3>
              <p className="text-xs text-[#6B6562]">
                Active category classifications aligned with wardrobe schema
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: "Tops", desc: "Shirts, T-shirts, Blouses, Kurtis, Knitwear", status: "Active" },
                { name: "Bottoms", desc: "Trousers, Jeans, Skirts, Palazzos, Shorts", status: "Active" },
                { name: "Dresses", desc: "Maxi, Midi, Slip dresses, Gowns, Sarees", status: "Active" },
                { name: "Outerwear", desc: "Blazers, Trenches, Coats, Leather jackets", status: "Active" },
                { name: "Shoes", desc: "Loafers, Boots, Heels, Sneakers, Sandals", status: "Active" },
                { name: "Bags & Accessories", desc: "Handbags, Totes, Scarves, Jewelry, Belts", status: "Active" },
              ].map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-[#E5DBD0] bg-[#FDFBF8] p-5 space-y-2 transition hover:border-[#C98F91]"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-serif-editorial text-lg font-semibold text-[#242323]">
                      {item.name}
                    </h4>
                    <span className="rounded-full bg-[#EFF2EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#6C765E]">
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#6B6562] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer variant="minimal" />
    </div>
  );
}
