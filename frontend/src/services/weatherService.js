/**
 * Client-Side Weather & Geolocation Service for OutfitMuse
 */

const API_URL = "http://localhost:5000/api";

const STORAGE_KEYS = {
    LOCATION: "outfitmuse_selected_location",
    WEATHER: "outfitmuse_weather_cache",
};

/**
 * Get cached location or default
 */
export const getCachedLocation = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.LOCATION);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.warn("Error reading cached location:", e);
    }
    return {
        name: "Paris",
        country: "France",
        lat: 48.8566,
        lon: 2.3522
    };
};

/**
 * Save selected location to local cache
 */
export const setCachedLocation = (location) => {
    try {
        localStorage.setItem(STORAGE_KEYS.LOCATION, JSON.stringify(location));
    } catch (e) {
        console.warn("Error saving cached location:", e);
    }
};

/**
 * Detect current location via browser Geolocation API
 */
export const detectBrowserLocation = () => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            return reject(new Error("Geolocation is not supported by your browser"));
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    lat: position.coords.latitude,
                    lon: position.coords.longitude,
                    accuracy: position.coords.accuracy
                });
            },
            (error) => {
                let msg = "Failed to determine your location.";
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        msg = "Location access was denied. You can still search for your city manually.";
                        break;
                    case error.POSITION_UNAVAILABLE:
                        msg = "Location information is currently unavailable. Please search manually.";
                        break;
                    case error.TIMEOUT:
                        msg = "Location request timed out. Please try again or search manually.";
                        break;
                    default:
                        msg = error.message || msg;
                }
                reject(new Error(msg));
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000 // 5 minutes cache
            }
        );
    });
};

/**
 * Fetch current weather from backend API
 */
export const fetchCurrentWeather = async ({ lat, lon, city, name, country, state } = {}) => {
    const token = sessionStorage.getItem("token");
    const headers = {};
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const params = new URLSearchParams();
    if (lat !== undefined && lon !== undefined) {
        params.append("lat", lat);
        params.append("lon", lon);
        if (name) params.append("name", name);
        if (country) params.append("country", country);
        if (state) params.append("state", state);
    } else if (city) {
        params.append("city", city);
    }

    const res = await fetch(`${API_URL}/weather/current?${params.toString()}`, {
        headers
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to retrieve real-time weather");
    }

    // Cache the fresh weather data
    try {
        sessionStorage.setItem(STORAGE_KEYS.WEATHER, JSON.stringify(data.data));
    } catch {
        // Ignore cache storage errors
    }

    return data.data;
};

/**
 * Search cities for autocomplete
 */
export const searchCities = async (query) => {
    if (!query || query.trim().length < 2) return [];

    const res = await fetch(`${API_URL}/weather/search?query=${encodeURIComponent(query.trim())}`);
    const data = await res.json();

    if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to search locations");
    }

    return data.results || [];
};

/**
 * Save user's preferred location to backend profile
 */
export const saveUserLocationToProfile = async (location) => {
    const token = sessionStorage.getItem("token");
    if (!token) return;

    try {
        const res = await fetch(`${API_URL}/weather/user-location`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(location)
        });
        return await res.json();
    } catch (err) {
        console.warn("Failed to persist user location to profile:", err.message);
    }
};

/**
 * Retrieve user's preferred location from backend profile
 */
export const getUserSavedLocationFromProfile = async () => {
    const token = sessionStorage.getItem("token");
    if (!token) return null;

    try {
        const res = await fetch(`${API_URL}/weather/user-location`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        return data.preferredLocation || null;
    } catch (err) {
        console.warn("Failed to get profile location:", err.message);
        return null;
    }
};
