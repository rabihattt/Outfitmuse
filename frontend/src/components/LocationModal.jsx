import { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Search,
  Navigation,
  X,
  Loader2,
  Check,
  Compass,
  AlertCircle,
} from "lucide-react";
import { searchCities, detectBrowserLocation } from "../services/weatherService";

const POPULAR_LOCATIONS = [
  { name: "Paris", country: "France", lat: 48.8566, lon: 2.3522, displayName: "Paris, France" },
  { name: "New York", country: "United States", lat: 40.7128, lon: -74.006, displayName: "New York, NY, United States" },
  { name: "London", country: "United Kingdom", lat: 51.5074, lon: -0.1278, displayName: "London, United Kingdom" },
  { name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503, displayName: "Tokyo, Japan" },
  { name: "Milan", country: "Italy", lat: 45.4642, lon: 9.19, displayName: "Milan, Italy" },
  { name: "Dhaka", country: "Bangladesh", lat: 23.8103, lon: 90.4125, displayName: "Dhaka, Bangladesh" },
  { name: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093, displayName: "Sydney, Australia" },
];

export default function LocationModal({ isOpen, onClose, onSelectLocation, currentLocation }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState("");
  const searchTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setResults([]);
      setError("");
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setError("");

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (val.trim().length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const hits = await searchCities(val);
        setResults(hits);
        if (hits.length === 0) {
          setError(`No cities found matching "${val}".`);
        }
      } catch (err) {
        setError(err.message || "Failed to search cities");
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
  };

  const handleDetectLocation = async () => {
    try {
      setDetecting(true);
      setError("");

      const coords = await detectBrowserLocation();
      onSelectLocation({
        name: "My Current Location",
        lat: coords.lat,
        lon: coords.lon,
        isDetected: true,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setDetecting(false);
    }
  };

  const handlePick = (loc) => {
    onSelectLocation({
      name: loc.name,
      country: loc.country || "",
      state: loc.state || "",
      lat: loc.lat,
      lon: loc.lon,
      displayName: loc.displayName || `${loc.name}${loc.country ? `, ${loc.country}` : ""}`,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#242323]/55 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-[#E5DBD0] bg-[#FDFBF8] p-6 sm:p-8 shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E5DBD0]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F6ECEC] text-[#C98F91]">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif-editorial text-xl font-semibold text-[#242323]">
                Climate Location
              </h3>
              <p className="text-xs text-[#6B6562]">
                Sync outfits with local weather
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DBD0] bg-white text-[#6B6562] transition hover:border-[#C98F91] hover:text-[#242323]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Active Location Pill */}
        {currentLocation && (
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#F2ECE4] px-4 py-2.5 text-xs">
            <span className="text-[#6B6562]">Active City</span>
            <span className="flex items-center gap-1.5 font-semibold text-[#242323]">
              <MapPin className="h-3.5 w-3.5 text-[#6C765E]" />
              {currentLocation.displayName || currentLocation.name || "Paris"}
            </span>
          </div>
        )}

        {/* GPS Button */}
        <div className="mt-4">
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={detecting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#D6C8B9] bg-white py-3 px-4 text-xs font-semibold text-[#242323] transition-all hover:border-[#C98F91] hover:bg-[#F6ECEC]/60 disabled:opacity-60"
          >
            {detecting ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#C98F91]" />
            ) : (
              <Navigation className="h-4 w-4 text-[#C98F91]" />
            )}
            <span>{detecting ? "Locating via GPS..." : "Use Current GPS Location"}</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mt-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A938E]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleQueryChange}
            placeholder="Search city (London, Tokyo, Milan...)"
            className="h-11 w-full rounded-2xl border border-[#D6C8B9] bg-white pl-10 pr-10 text-xs text-[#242323] placeholder:text-[#9A938E] outline-none transition focus:border-[#242323] focus:ring-2 focus:ring-[#C98F91]/25"
          />
          {searching && (
            <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-[#C98F91]" />
          )}
          {query && !searching && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setResults([]);
                setError("");
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#6B6562] hover:text-[#242323]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#C98F91]/40 bg-[#F6ECEC] p-3 text-xs text-[#242323]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#A77B85] mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* Search Results */}
        {results.length > 0 && (
          <div className="mt-3 max-h-48 overflow-y-auto rounded-2xl border border-[#E5DBD0] bg-white shadow-md divide-y divide-[#F2ECE4]">
            {results.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => handlePick(loc)}
                className="flex w-full items-center justify-between p-3 text-left text-xs transition hover:bg-[#F8F5F0]"
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-3.5 w-3.5 text-[#C98F91]" />
                  <span className="font-medium text-[#242323]">{loc.displayName}</span>
                </div>
                <span className="rounded-full bg-[#EFF2EC] px-2.5 py-0.5 text-[10px] font-semibold text-[#6C765E]">
                  Select
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Fashion Capitals */}
        <div className="mt-6 pt-4 border-t border-[#E5DBD0]">
          <div className="flex items-center gap-1.5 mb-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B6562]">
            <Compass className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span>Fashion Capitals</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {POPULAR_LOCATIONS.map((city) => {
              const isSelected = currentLocation?.name?.toLowerCase() === city.name.toLowerCase();

              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => handlePick(city)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? "bg-[#242323] text-[#F8F5F0] shadow-xs"
                      : "border border-[#E5DBD0] bg-white text-[#242323] hover:border-[#C98F91] hover:bg-[#F6ECEC]/60"
                  }`}
                >
                  <span>{city.name}</span>
                  {isSelected && <Check className="h-3 w-3 text-[#C5A46D]" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
