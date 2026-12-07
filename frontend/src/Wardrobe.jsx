import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  X,
  UploadCloud,
  Shirt,
  Search,
  Sparkles,
  Eye,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";
const OCCASION_OPTIONS = ["Casual", "Office", "Formal", "Party", "Wedding", "Weekend", "Festive"];

const getWardrobeCategory = (garmentClass = "") => {
  const name = garmentClass.toLowerCase().replace(/[_-]+/g, " ");

  if (/dress|gown|jumpsuit|romper/.test(name)) return "Dresses";
  if (/jean|trouser|pant|skirt|shorts|legging|jogger|palazzo/.test(name)) return "Bottoms";
  if (/shoe|sneaker|boot|sandal|heel|slipper|loafer/.test(name)) return "Shoes";
  if (/backpack|handbag|purse|tote|\bbag\b/.test(name)) return "Bags";
  if (/jacket|coat|blazer|trench|parka|outerwear|cardigan/.test(name)) return "Outerwear";
  if (/shirt|t shirt|tee|blouse|top|sweater|hoodie|knit|kurti|tank|camisole|polo|sweatshirt/.test(name)) return "Tops";
  if (/scarf|belt|watch|jewel|tie|glove|sock|hat|cap|sunglass|accessor/.test(name)) return "Accessories";

  return "";
};

export default function WardrobePreview({ onOpenRecommendations }) {
  const [clothes, setClothes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSeason, setSelectedSeason] = useState("All");
  const [selectedOccasion, setSelectedOccasion] = useState("All");
  const [itemToDelete, setItemToDelete] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    color: "",
    season: "",
    occasion: [],
    comfortType: "",
    breathable: "",
    quickDry: "",
    waterResistant: "",
    image: null,
  });

  const [preview, setPreview] = useState(null);

  // ── ML Classification State ───────────────────────────────────────────────
  const [classifying, setClassifying] = useState(false);
  const [mlResult, setMlResult] = useState(null);

  const fetchWardrobe = async () => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem("token");

      const response = await fetch(`${API_URL}/wardrobe`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load wardrobe collection");
      }

      setClothes(data.items || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWardrobe();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const toggleOccasion = (occasion) => {
    setFormData((prev) => ({
      ...prev,
      occasion: prev.occasion.includes(occasion)
        ? prev.occasion.filter((value) => value !== occasion)
        : [...prev.occasion, occasion],
    }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPEG, PNG, WebP).");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size exceeds 5MB limit.");
      return;
    }

    setError("");
    setMlResult(null);
    setFormData((prev) => ({
      ...prev,
      name: "",
      category: "",
      image: file,
    }));

    setPreview(URL.createObjectURL(file));

    // ── ML Auto-classification ────────────────────────────────────────────
    try {
      setClassifying(true);
      const classifyForm = new FormData();
      classifyForm.append("image", file);

      const res = await fetch(`${API_URL}/classify`, {
        method: "POST",
        body: classifyForm,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Garment prediction failed.");
      }

      const predictions = Array.isArray(data.predictions) ? data.predictions : [];
      const top = predictions[0];
      if (!top?.class) {
        throw new Error("The model did not return a garment prediction.");
      }

      const toPercent = (confidence) => Math.round((Number(confidence) || 0) * 100);
      const cls = {
        predicted_class: top.class,
        wardrobe_category: getWardrobeCategory(top.class),
        confidence: toPercent(top.confidence),
        top_predictions: predictions.map((prediction) => ({
          class: prediction.class,
          confidence: toPercent(prediction.confidence),
        })),
      };
      setMlResult(cls);
      setFormData((prev) => ({
        ...prev,
        name: cls.predicted_class,
        category: cls.wardrobe_category || prev.category,
      }));
    } catch (classificationError) {
      setMlResult({ error: classificationError.message || "Garment prediction is unavailable." });
    } finally {
      setClassifying(false);
    }
  };

  const resetForm = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFormData({
      name: "",
      category: "",
      color: "",
      season: "",
      occasion: [],
      comfortType: "",
      breathable: "",
      quickDry: "",
      waterResistant: "",
      image: null,
    });

    setPreview(null);
    setMlResult(null);
    setClassifying(false);
    setShowForm(false);
    setError("");
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.image) {
      setError("Name and an image are required.");
      return;
    }

    try {
      setUploading(true);
      setError("");

      const token = sessionStorage.getItem("token");
      const uploadData = new FormData();

      uploadData.append("name", formData.name.trim());
      uploadData.append("category", formData.category);
      uploadData.append("color", formData.color.trim());
      uploadData.append("season", formData.season || "All Season");
      uploadData.append("occasion", JSON.stringify(formData.occasion.length ? formData.occasion : ["Casual"]));
      ["comfortType", "breathable", "quickDry", "waterResistant"].forEach((field) => {
        if (formData[field] !== "") uploadData.append(field, formData[field]);
      });
      uploadData.append("image", formData.image);

      const response = await fetch(`${API_URL}/wardrobe`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: uploadData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to upload clothing piece");
      }

      setClothes((prev) => [data.item, ...prev]);
      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async (id) => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(`${API_URL}/wardrobe/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setClothes((prev) => prev.filter((item) => item._id !== id));
      setItemToDelete(null);
      if (previewItem?._id === id) {
        setPreviewItem(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const categories = ["All", "Tops", "Bottoms", "Dresses", "Outerwear", "Shoes", "Bags", "Accessories"];

  const filteredClothes = clothes.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.color && item.color.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSeason = selectedSeason === "All" || item.season === selectedSeason;
    const itemOccasions = Array.isArray(item.occasion) ? item.occasion : String(item.occasion || "").split(",").map((value) => value.trim());
    const matchesOccasion = selectedOccasion === "All" || itemOccasions.includes(selectedOccasion);

    return matchesSearch && matchesCategory && matchesSeason && matchesOccasion;
  });

  const getCategoryCount = (cat) => {
    if (cat === "All") return clothes.length;
    return clothes.filter((item) => item.category === cat).length;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#F2C5C7] border-t-[#D98286]" />
        <p className="mt-4 font-serif-editorial text-xl text-[#2D2626]">
          Opening your wardrobe gallery...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header & Filter Console */}
      <section className="editorial-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D98286]">
              <Shirt className="h-3.5 w-3.5 text-[#D98286]" />
              Digital Closet
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#2D2626]">
              Wardrobe Gallery
            </h1>
            <p className="text-xs text-[#6E615F]">
              <strong className="text-[#2D2626] tabular-nums">{clothes.length}</strong> curated pieces organized by category, tone, and season.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setError("");
                setShowForm(true);
              }}
              className="btn-primary group inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs"
            >
              <Plus className="h-4 w-4 text-white transition-transform duration-300 group-hover:rotate-90" />
              <span>Add Piece</span>
            </button>

            {onOpenRecommendations && (
              <button
                type="button"
                onClick={onOpenRecommendations}
                className="btn-outline-ivory inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D98286]" />
                <span>Style Outfits</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-7 pt-6 border-t border-[#DADDE2] space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A7C79]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search piece or color..."
                className="input-luxury h-10 w-full rounded-full bg-[#FCF9F2] pl-10 pr-8 text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#6E615F] hover:text-[#2D2626]"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <select
                value={selectedSeason}
                onChange={(e) => setSelectedSeason(e.target.value)}
                aria-label="Filter by season"
                className="input-luxury h-10 flex-1 md:flex-none rounded-full px-4 text-xs font-semibold"
              >
                <option value="All">All Seasons</option>
                <option value="Summer">Summer</option>
                <option value="Winter">Winter</option>
                <option value="Spring">Spring</option>
                <option value="Autumn">Autumn</option>
                <option value="All Season">All Season</option>
              </select>

              <select
                value={selectedOccasion}
                onChange={(e) => setSelectedOccasion(e.target.value)}
                aria-label="Filter by occasion"
                className="input-luxury h-10 flex-1 md:flex-none rounded-full px-4 text-xs font-semibold"
              >
                <option value="All">All Occasions</option>
                <option value="Casual">Casual</option>
                <option value="Office">Office</option>
                <option value="Formal">Formal</option>
                <option value="Party">Party</option>
                <option value="Wedding">Wedding</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {categories.map((cat) => {
              const count = getCategoryCount(cat);
              const isActive = selectedCategory === cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-[#D98286] text-white shadow-[0_8px_18px_-8px_rgba(217,130,134,0.65)]"
                      : "border border-[#DADDE2] bg-[#FCF9F2] text-[#6E615F] hover:border-[#D98286] hover:bg-[#F8EFDA] hover:text-[#2D2626]"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      isActive ? "bg-white/25 text-white" : "bg-[#F8EFDA] text-[#2D2626]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between rounded-2xl border border-[#D98286] bg-[#F2C5C7]/40 p-4 text-xs font-semibold text-[#2D2626] animate-fade-in">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} className="text-[#2D2626]">
            ✕
          </button>
        </div>
      )}

      {/* Garment Grid */}
      {filteredClothes.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-[#DADDE2] bg-white/80 py-20 px-6 text-center animate-fade-in">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F2C5C7]/45 text-[#D98286]">
            <Shirt className="h-6 w-6" />
          </div>
          <h3 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">
            {clothes.length === 0 ? "Your Closet is Empty" : "No Matching Pieces"}
          </h3>
          <p className="mx-auto max-w-sm text-xs leading-relaxed text-[#6E615F] mt-2 mb-6">
            {clothes.length === 0
              ? "Upload photos of your tops, bottoms, dresses, and outerwear to begin styling."
              : "Adjust your search or category filters to view more pieces."}
          </p>

          <button
            type="button"
            onClick={() => {
              if (clothes.length === 0) {
                setShowForm(true);
              } else {
                setSearchQuery("");
                setSelectedCategory("All");
                setSelectedSeason("All");
                setSelectedOccasion("All");
              }
            }}
            className="btn-primary rounded-full px-6 py-3 text-xs"
          >
            {clothes.length === 0 ? "+ Add First Piece" : "Reset Filters"}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
          {filteredClothes.map((item) => (
            <article
              key={item._id}
              onClick={() => setPreviewItem(item)}
              className="editorial-card group cursor-pointer relative flex flex-col overflow-hidden rounded-3xl"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F8EFDA]/70">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2D2626]/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <span className="absolute left-3 top-3 rounded-full bg-white/92 backdrop-blur-md px-3 py-1 text-[10px] font-semibold text-[#2D2626] shadow-2xs border border-[#DADDE2]/60">
                  {item.category}
                </span>

                <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-90 sm:opacity-0 transition-opacity duration-200 sm:group-hover:opacity-100">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/92 backdrop-blur-md text-[#2D2626] shadow-xs">
                    <Eye className="h-3.5 w-3.5" />
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setItemToDelete(item);
                    }}
                    title="Remove from wardrobe"
                    aria-label={`Delete ${item.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/92 backdrop-blur-md text-[#6E615F] shadow-xs transition hover:bg-[#F2C5C7]/60 hover:text-[#B25B60]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-1.5">
                <h4 className="font-semibold text-sm text-[#2D2626] truncate">
                  {item.name}
                </h4>

                <div className="flex items-center justify-between gap-2 text-[11px] text-[#6E615F]">
                  <span className="truncate">
                    {item.color || "Neutral"}
                    {item.season ? ` • ${item.season}` : ""}
                  </span>
                  {item.occasion && (
                    <span className="shrink-0 rounded-full bg-[#F8EFDA] border border-[#DADDE2]/70 px-2 py-0.5 text-[10px] font-medium text-[#4E4240]">
                      {Array.isArray(item.occasion) ? item.occasion.join(", ") : item.occasion}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Garment Quick-View Lightbox */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2626]/55 backdrop-blur-sm animate-fade-in"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="relative grid w-full max-w-2xl grid-cols-1 sm:grid-cols-2 overflow-hidden rounded-3xl border border-[#DADDE2] bg-white shadow-[0_28px_64px_-20px_rgba(45,38,38,0.3)] animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[3/4] bg-[#F8EFDA]">
              <img
                src={previewItem.imageUrl}
                alt={previewItem.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="badge-soft-pink rounded-full px-3 py-1 text-[11px] font-semibold">
                    {previewItem.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    aria-label="Close preview"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DADDE2] text-[#6E615F] transition hover:border-[#D98286] hover:text-[#2D2626]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">
                  {previewItem.name}
                </h3>

                <dl className="mt-5 space-y-3 border-t border-[#DADDE2] pt-4 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#6E615F]">Color</dt>
                    <dd className="font-semibold text-[#2D2626]">
                      {previewItem.color || "Unspecified"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6E615F]">Season</dt>
                    <dd className="font-semibold text-[#2D2626]">
                      {previewItem.season || "All Season"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6E615F]">Occasion</dt>
                    <dd className="font-semibold text-[#2D2626]">
                      {Array.isArray(previewItem.occasion) ? previewItem.occasion.join(", ") || "Casual" : previewItem.occasion || "Casual"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex items-center gap-2.5 pt-4 border-t border-[#DADDE2]">
                {onOpenRecommendations && (
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewItem(null);
                      onOpenRecommendations();
                    }}
                    className="btn-primary flex-1 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-white" />
                    <span>Style Piece</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setItemToDelete(previewItem)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#D98286]/45 bg-[#F2C5C7]/35 px-4 py-2.5 text-xs font-semibold text-[#B25B60] transition hover:bg-[#F2C5C7]/65"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Clothing Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2626]/50 backdrop-blur-sm animate-fade-in"
          onClick={resetForm}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#DADDE2] bg-[#FCF9F2] p-6 sm:p-8 shadow-[0_28px_64px_-20px_rgba(45,38,38,0.28)] animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#DADDE2]">
              <div>
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">
                  Add Garment
                </h3>
                <p className="text-xs text-[#6E615F]">
                  Catalog a new piece into your closet
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={uploading}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DADDE2] bg-white text-[#6E615F] transition hover:border-[#D98286] hover:text-[#2D2626]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#2D2626]">
                    Garment Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Ivory Silk Blouse"
                    required
                    className="input-luxury h-11 w-full rounded-xl px-3.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#2D2626]">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="input-luxury h-11 w-full rounded-xl px-3.5 text-sm"
                  >
                    <option value="">Select Category</option>
                    <option value="Tops">Tops</option>
                    <option value="Bottoms">Bottoms</option>
                    <option value="Dresses">Dresses</option>
                    <option value="Outerwear">Outerwear</option>
                    <option value="Shoes">Shoes</option>
                    <option value="Bags">Bags</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#2D2626]">
                    Color Tone
                  </label>
                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="Warm Champagne, Sage..."
                    className="input-luxury h-11 w-full rounded-xl px-3.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#2D2626]">
                    Season
                  </label>
                  <select
                    name="season"
                    value={formData.season}
                    onChange={handleChange}
                    className="input-luxury h-11 w-full rounded-xl px-3.5 text-sm"
                  >
                    <option value="">Select Season</option>
                    <option value="All Season">All Season</option>
                    <option value="Summer">Summer</option>
                    <option value="Winter">Winter</option>
                    <option value="Spring">Spring</option>
                    <option value="Autumn">Autumn</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#2D2626]">
                    Occasion
                  </label>
                  <p className="mb-2 text-xs text-[#6E615F]">Choose all that apply.</p>
                  <div className="flex flex-wrap gap-2">
                    {OCCASION_OPTIONS.map((occasion) => {
                      const selected = formData.occasion.includes(occasion);
                      return (
                        <button
                          key={occasion}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleOccasion(occasion)}
                          className={`rounded-full border px-3.5 py-2 text-xs font-medium transition ${selected ? "border-[#D98286] bg-[#F2C5C7]/45 text-[#8E4F52]" : "border-[#DADDE2] bg-white text-[#6E615F] hover:border-[#D98286]"}`}
                        >
                          {occasion}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#2D2626]">Comfort style (optional)</label>
                  <select name="comfortType" value={formData.comfortType} onChange={handleChange} className="input-luxury h-11 w-full rounded-xl px-3.5 text-sm">
                    <option value="">Unknown</option><option>Simple and comfortable</option><option>Trendy and fashionable</option><option>Elegant and sophisticated</option><option>Bold and experimental</option><option>Modest and traditional</option>
                  </select>
                </div>
                {[["breathable", "Breathable"], ["quickDry", "Quick drying"], ["waterResistant", "Water resistant"]].map(([field, label]) => (
                  <div key={field}>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#2D2626]">{label} (optional)</label>
                    <select name={field} value={formData[field]} onChange={handleChange} className="input-luxury h-11 w-full rounded-xl px-3.5 text-sm">
                      <option value="">Unknown</option><option value="true">Yes</option><option value="false">No</option>
                    </select>
                  </div>
                ))}
              </div>

              {/* Photo Dropzone */}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#2D2626]">
                  Garment Photo *
                </label>

                <div className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DADDE2] bg-white p-6 text-center transition hover:border-[#D98286] hover:bg-[#FCF9F2]">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    required={!preview}
                    className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                  />

                  {preview ? (
                    <div className="relative flex flex-col items-center gap-2">
                      <img
                        src={preview}
                        alt="Clothing Preview"
                        className="h-40 w-32 rounded-xl object-cover shadow-sm border border-[#DADDE2]"
                      />

                      {/* ML Classification Badge */}
                      {classifying && (
                        <div className="flex items-center gap-1.5 rounded-full bg-[#F2C5C7]/50 px-3 py-1 text-[11px] font-semibold text-[#B25B60]">
                          <Sparkles className="h-3 w-3 animate-pulse" />
                          AI detecting clothing type…
                        </div>
                      )}

                      {!classifying && mlResult && (
                        <div className="flex flex-col items-center gap-1 rounded-2xl border border-[#DADDE2] bg-[#FCF9F2] px-4 py-2 text-center text-[11px] text-[#6E615F]">
                          {mlResult.error ? (
                            <div className="font-semibold">{mlResult.error}</div>
                          ) : (
                            <>
                              <div className="flex items-center gap-1 font-bold">
                                <Sparkles className="h-3 w-3" />
                                Top prediction: {mlResult.predicted_class}
                                <span className="ml-1 rounded-full bg-[#5F735B] px-2 py-0.5 text-[10px] text-white">
                                  {mlResult.confidence}%
                                </span>
                              </div>
                              {mlResult.top_predictions?.length > 1 && (
                                <div className="text-[10px]">
                                  Other predictions: {mlResult.top_predictions.slice(1, 3).map(p => `${p.class} (${p.confidence}%)`).join(", ")}
                                </div>
                              )}
                              {mlResult.wardrobe_category && (
                                <div className="text-[10px] font-semibold text-[#D98286]">
                                  Suggested category: {mlResult.wardrobe_category}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      )}

                      <span className="text-xs font-medium text-[#5F735B]">
                        Photo ready. Click to replace.
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2C5C7]/45 text-[#D98286]">
                        <UploadCloud className="h-6 w-6" />
                      </div>
                      <p className="text-xs font-semibold text-[#2D2626]">
                        Click or drop garment photo
                      </p>
                      <p className="text-[11px] text-[#6E615F]">
                        PNG, JPG, WebP up to 5MB
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#DADDE2]">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={uploading}
                  className="btn-outline-ivory rounded-full px-6 py-2.5 text-xs"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={uploading}
                  className="btn-primary rounded-full px-7 py-2.5 text-xs disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : "Save Piece"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2626]/55 backdrop-blur-sm animate-fade-in"
          onClick={() => setItemToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#DADDE2] bg-white p-6 shadow-2xl text-center space-y-4 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F2C5C7]/45 text-[#B25B60]">
              <Trash2 className="h-5 w-5" />
            </div>
            <h3 className="font-serif-editorial text-2xl font-semibold text-[#2D2626]">
              Remove Garment?
            </h3>
            <p className="text-xs leading-relaxed text-[#6E615F]">
              Remove <strong className="text-[#2D2626]">{itemToDelete.name}</strong> from your wardrobe?
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="btn-outline-ivory rounded-full px-5 py-2 text-xs"
              >
                Keep
              </button>
              <button
                type="button"
                onClick={() => confirmDelete(itemToDelete._id)}
                className="rounded-full bg-[#B25B60] px-6 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#9E494E]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
