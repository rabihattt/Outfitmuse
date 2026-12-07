import { useState, useEffect } from "react";

import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";
import StyleProfile from "./StyleProfile";
import WardrobePreview from "./Wardrobe";
import RecommendationsView from "./components/RecommendationsView";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MuseChat from "./components/MuseChat";
import MuseChatBoundary from "./components/MuseChatBoundary";
import { FeedbackCenter, MyReports } from "./components/FeedbackCenter";
import AnnouncementBanner from "./components/AnnouncementBanner";
import {
  getCachedLocation,
  setCachedLocation,
  fetchCurrentWeather,
  saveUserLocationToProfile,
  getUserSavedLocationFromProfile,
  detectBrowserLocation,
} from "./services/weatherService";

const API_URL = "http://localhost:5000/api";

// Restore User Session
const getStoredUser = () => {
  try {
    const token = sessionStorage.getItem("token");
    const user = JSON.parse(sessionStorage.getItem("user"));
    return token && user ? user : null;
  } catch {
    return null;
  }
};

// Restore Admin Session
const getStoredAdmin = () => {
  try {
    const token = sessionStorage.getItem("adminToken");
    const admin = JSON.parse(sessionStorage.getItem("admin"));
    return token && admin ? admin : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [user, setUser] = useState(getStoredUser);
  const [admin, setAdmin] = useState(getStoredAdmin);
  const [museRecommendation, setMuseRecommendation] = useState(null);
  const [museOpenSignal, setMuseOpenSignal] = useState(0);

  const openMuseForOutfit = (capsule, requestedOccasion) => {
    setMuseRecommendation(capsule ? { outfitKey: capsule.outfitKey, occasion: requestedOccasion || "All" } : null);
    setMuseOpenSignal((value) => value + 1);
  };

  // Geo-Contextual Smart Styling State
  const [currentLocation, setCurrentLocation] = useState(getCachedLocation);
  const [weatherData, setWeatherData] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");

  const [page, setPage] = useState(() => {
    if (sessionStorage.getItem("adminToken")) {
      return "adminDashboard";
    }

    if (sessionStorage.getItem("token")) {
      return "checkingProfile";
    }

    return "login";
  });

  // Check User Style Profile Status
  const checkProfileStatus = async () => {
    const token = sessionStorage.getItem("token");

    try {
      const response = await fetch(`${API_URL}/style-profile/status`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to check profile status");
      }

      const data = await response.json();

      setPage(data.completed ? "userDashboard" : "styleProfile");
    } catch (error) {
      console.error("Profile status error:", error);
      setPage("userDashboard");
    }
  };

  // Restore User Profile Status on Page Refresh
  useEffect(() => {
    if (sessionStorage.getItem("adminToken")) {
      return;
    }

    if (sessionStorage.getItem("token")) {
      const timer = window.setTimeout(() => { void checkProfileStatus(); }, 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  // Fetch Weather Data for Active Location
  const loadWeather = async (loc = null) => {
    const targetLoc = loc || currentLocation;
    setWeatherLoading(true);
    setWeatherError("");

    try {
      const data = await fetchCurrentWeather({
        lat: targetLoc?.lat,
        lon: targetLoc?.lon,
        city: targetLoc?.name,
        name: targetLoc?.name,
        country: targetLoc?.country,
        state: targetLoc?.state,
      });
      setWeatherData(data);
      if (data.location) {
        const apiLocationName = data.location.name;
        const locationName = apiLocationName && apiLocationName !== "Selected Location"
          ? apiLocationName
          : targetLoc?.name;
        const resolvedLocation = {
          ...targetLoc,
          ...data.location,
          name: locationName || data.location.name,
          displayName: targetLoc?.displayName || data.location.displayName,
        };
        setCurrentLocation(resolvedLocation);
        setCachedLocation(resolvedLocation);
      }
    } catch (err) {
      console.warn("Weather load error, using resilient fallback context:", err.message);
      setWeatherError(err.message || "Failed to load real-time weather");
      setWeatherData(null);
    } finally {
      setWeatherLoading(false);
    }
  };

  // Initialize Weather & User Preferred Location
  useEffect(() => {
    const initLocationAndWeather = async () => {
      if (user) {
        try {
          const profileLoc = await getUserSavedLocationFromProfile();
          if (profileLoc && profileLoc.name) {
            setCurrentLocation(profileLoc);
            setCachedLocation(profileLoc);
            await loadWeather(profileLoc);
            return;
          }
        } catch {
          // Fall through to cached location
        }
      }
      await loadWeather(currentLocation);
    };

    initLocationAndWeather();
  }, [user]);

  // Handle Location Selection
  const handleSelectLocation = async (newLoc) => {
    setWeatherData(null);
    setCurrentLocation(newLoc);
    setCachedLocation(newLoc);
    if (user) {
      saveUserLocationToProfile(newLoc);
    }
    await loadWeather(newLoc);
  };

  // Handle GPS Geolocation Detection
  const handleDetectLocation = async () => {
    setWeatherLoading(true);
    setWeatherError("");
    try {
      const coords = await detectBrowserLocation();
      const detectedLoc = {
        name: "My Current Location",
        lat: coords.lat,
        lon: coords.lon,
        isDetected: true,
      };
      setWeatherData(null);
      setCurrentLocation(detectedLoc);
      setCachedLocation(detectedLoc);
      if (user) {
        saveUserLocationToProfile(detectedLoc);
      }
      await loadWeather(detectedLoc);
    } catch (err) {
      setWeatherError(err.message);
      setWeatherLoading(false);
    }
  };

  // User Logout
  const handleUserLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    setUser(null);
    setPage("login");
  };

  // Admin Logout
  const handleAdminLogout = () => {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("admin");

    setAdmin(null);
    setPage("login");
  };

  // Admin Login Success
  const handleAdminLogin = (loggedInAdmin) => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    setUser(null);
    setAdmin(loggedInAdmin);
    setPage("adminDashboard");
  };

  // User Login Success
  const handleUserLogin = async (loggedInUser) => {
    sessionStorage.removeItem("adminToken");
    sessionStorage.removeItem("admin");

    setAdmin(null);
    setUser(loggedInUser);
    setPage("checkingProfile");

    await checkProfileStatus();
  };

  // Style Profile Completion
  const handleStyleProfileComplete = () => {
    setPage("userDashboard");
  };

  // Navigation Helper
  const navigateTo = (destinationPage) => {
    setPage(destinationPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Checking Profile Loading Screen
  if (page === "checkingProfile") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F1E4] text-[#2D2626] atelier-grid-bg px-6">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-full gradient-pastel-rose text-base font-semibold tracking-widest text-white shadow-[0_16px_36px_-12px_rgba(217,130,134,0.65)] animate-pulse">
          OM
          <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-[#F7F1E4] bg-[#F2C5C7]" />
        </div>
        <div className="mt-6 font-serif-editorial text-2xl sm:text-3xl font-semibold tracking-[0.18em] text-[#2D2626]">
          OUTFITMUSE
        </div>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#6E615F]">
          Preparing your styling salon...
        </p>
        <div className="mt-6 h-1.5 w-44 overflow-hidden rounded-full bg-[#DADDE2]/70">
          <div className="h-full w-1/2 rounded-full gradient-pastel-rose animate-pulse" />
        </div>
      </div>
    );
  }

  // Admin Dashboard
  if (page === "adminDashboard" && admin) {
    return (
      <div key="adminDashboard" className="animate-page-enter">
        <AdminDashboard admin={admin} onLogout={handleAdminLogout} />
      </div>
    );
  }

  // Admin Login Page
  if (page === "adminLogin") {
    return (
      <div key="adminLogin" className="animate-page-enter">
        <AdminLogin
          onBack={() => setPage("login")}
          onLogin={handleAdminLogin}
        />
      </div>
    );
  }

  // Registration Page
  if (page === "register") {
    return (
      <div key="register" className="animate-page-enter">
        <Register onSwitch={() => setPage("login")} />
      </div>
    );
  }

  // User Login Page
  if (page === "login") {
    return (
      <div key="login" className="animate-page-enter">
        <Login
          onSwitch={() => setPage("register")}
          onLogin={handleUserLogin}
          onAdminLogin={() => setPage("adminLogin")}
        />
      </div>
    );
  }

  // Authenticated Member Pages (Wrapped in Consistent Navbar and Editorial Footer)
  if (user) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[#F7F1E4] text-[#2D2626] atelier-grid-bg selection:bg-[#D98286] selection:text-white">
        {/* Consistent Reusable Navbar */}
        <Navbar
          activePage={page}
          onNavigate={navigateTo}
          onLogout={handleUserLogout}
          user={user}
          onAddClothes={() => navigateTo("wardrobe")}
        />

        {/* Dynamic Page Container with Smooth Page Transition */}
        <main
          key={page}
          className="mx-auto w-full max-w-7xl flex-1 px-5 sm:px-8 lg:px-12 py-8 lg:py-10 animate-page-enter"
        >
          {page === "userDashboard" && <AnnouncementBanner />}
          {page === "userDashboard" && (
            <Dashboard
              user={user}
              onLogout={handleUserLogout}
              onOpenWardrobe={() => navigateTo("wardrobe")}
              onOpenRecommendations={() => navigateTo("recommendations")}
              onOpenStyleProfile={() => navigateTo("styleProfile")}
              onAddClothes={() => navigateTo("wardrobe")}
              weatherData={weatherData}
              weatherLoading={weatherLoading}
              weatherError={weatherError}
              currentLocation={currentLocation}
              onRefreshWeather={() => loadWeather(currentLocation)}
              onSelectLocation={handleSelectLocation}
              onDetectLocation={handleDetectLocation}
            />
          )}

          {page === "wardrobe" && (
            <WardrobePreview
              onOpenRecommendations={() => navigateTo("recommendations")}
            />
          )}

          {page === "recommendations" && (
            <RecommendationsView
              onAskMuse={openMuseForOutfit}
              onOpenWardrobe={() => navigateTo("wardrobe")}
              onOpenStyleProfile={() => navigateTo("styleProfile")}
              weatherData={weatherData}
              currentLocation={currentLocation}
              onRefreshWeather={() => loadWeather(currentLocation)}
              onSelectLocation={handleSelectLocation}
            />
          )}

          {page === "looks" && (
            <RecommendationsView
              viewMode="looks"
              onOpenWardrobe={() => navigateTo("wardrobe")}
              onOpenStyleProfile={() => navigateTo("styleProfile")}
              weatherData={weatherData}
              currentLocation={currentLocation}
              onSelectLocation={handleSelectLocation}
            />
          )}

          {page === "styleProfile" && (
            <StyleProfile
              onComplete={handleStyleProfileComplete}
              onLogout={handleUserLogout}
              onBackToDashboard={() => navigateTo("userDashboard")}
            />
          )}

          {page === "feedback" && <FeedbackCenter />}
          {page === "reports" && <MyReports />}
        </main>

        {/* Consistent Reusable Editorial Footer */}
        <Footer onNavigate={navigateTo} variant="full" />
        <MuseChatBoundary>
          <MuseChat recommendation={museRecommendation} openSignal={museOpenSignal} onClearRecommendation={() => setMuseRecommendation(null)} />
        </MuseChatBoundary>
      </div>
    );
  }

  // Fallback
  return (
    <div key="login-fallback" className="animate-page-enter">
      <Login
        onSwitch={() => setPage("register")}
        onLogin={handleUserLogin}
        onAdminLogin={() => setPage("adminLogin")}
      />
    </div>
  );
}
