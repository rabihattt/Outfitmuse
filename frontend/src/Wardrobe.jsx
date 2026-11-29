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
    occasion: "",
    image: null,
  });

  const [preview, setPreview] = useState(null);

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

  const handleImageChange = (e) => {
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
    setFormData((prev) => ({
      ...prev,
      image: file,
    }));

    setPreview(URL.createObjectURL(file));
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
      occasion: "",
      image: null,
    });

    setPreview(null);
    setShowForm(false);
    setError("");
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.category || !formData.image) {
      setError("Name, category, and an image are required.");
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
      uploadData.append("occasion", formData.occasion || "Casual");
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
    const matchesOccasion = selectedOccasion === "All" || item.occasion === selectedOccasion;

    return matchesSearch && matchesCategory && matchesSeason && matchesOccasion;
  });

  const getCategoryCount = (cat) => {
    if (cat === "All") return clothes.length;
    return clothes.filter((item) => item.category === cat).length;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#E8DED3] border-t-[#242323]" />
        <p className="mt-4 font-serif-editorial text-xl text-[#242323]">
          Opening your wardrobe gallery...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header & Filter Console */}
      <section className="rounded-3xl border border-[#E5DBD0] bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A77B85]">
              <Shirt className="h-3.5 w-3.5 text-[#C5A46D]" />
              Digital Closet
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#242323]">
              Wardrobe Gallery
            </h1>
            <p className="text-xs text-[#6B6562]">
              <strong className="text-[#242323]">{clothes.length}</strong> curated pieces organized by category, tone, and season.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setError("");
                setShowForm(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#242323] px-6 py-3 text-xs font-semibold text-[#F8F5F0] shadow-sm transition hover:bg-[#3A3737] hover:shadow-md"
            >
              <Plus className="h-4 w-4 text-[#C5A46D]" />
              <span>Add Piece</span>
            </button>

            {onOpenRecommendations && (
              <button
                type="button"
                onClick={onOpenRecommendations}
                className="inline-flex items-center gap-2 rounded-full border border-[#D6C8B9] bg-[#FDFBF8] px-5 py-3 text-xs font-semibold text-[#242323] transition hover:border-[#C98F91] hover:bg-[#F2ECE4]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#C98F91]" />
                <span>Style Outfits</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-7 pt-6 border-t border-[#E5DBD0] space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9A938E]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search piece or color..."
                className="h-10 w-full rounded-full border border-[#D6C8B9] bg-[#FDFBF8] pl-10 pr-8 text-xs text-[#242323] placeholder:text-[#9A938E] outline-none transition focus:border-[#242323] focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#6B6562] hover:text-[#242323]"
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
                className="h-10 flex-1 md:flex-none rounded-full border border-[#D6C8B9] bg-white px-4 text-xs font-semibold text-[#242323] outline-none transition hover:border-[#C98F91]"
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
                className="h-10 flex-1 md:flex-none rounded-full border border-[#D6C8B9] bg-white px-4 text-xs font-semibold text-[#242323] outline-none transition hover:border-[#C98F91]"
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
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                    isActive
                      ? "bg-[#242323] text-[#F8F5F0] shadow-xs"
                      : "border border-[#E5DBD0] bg-[#FDFBF8] text-[#6B6562] hover:border-[#C98F91] hover:text-[#242323]"
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      isActive ? "bg-[#C98F91] text-white" : "bg-[#E8DED3] text-[#242323]"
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
        <div className="flex items-center justify-between rounded-2xl border border-[#C98F91] bg-[#F6ECEC] p-4 text-xs font-semibold text-[#242323] animate-fade-in">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} className="text-[#242323]">
            ✕
          </button>
        </div>
      )}

      {/* Garment Grid */}
      {filteredClothes.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-[#D6C8B9] bg-white/75 py-20 px-6 text-center animate-fade-in">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F2ECE4] text-[#C98F91]">
            <Shirt className="h-6 w-6" />
          </div>
          <h3 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
            {clothes.length === 0 ? "Your Closet is Empty" : "No Matching Pieces"}
          </h3>
          <p className="mx-auto max-w-sm text-xs leading-relaxed text-[#6B6562] mt-2 mb-6">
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
            className="rounded-full bg-[#242323] px-6 py-3 text-xs font-semibold text-[#F8F5F0] shadow-sm transition hover:bg-[#3A3737]"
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
              className="group cursor-pointer relative flex flex-col overflow-hidden rounded-3xl border border-[#E5DBD0] bg-white shadow-2xs transition-all duration-300 hover:border-[#C98F91] hover:shadow-lg hover:-translate-y-1"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2ECE4]">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#242323]/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <span className="absolute left-3 top-3 rounded-full bg-white/92 backdrop-blur-md px-3 py-1 text-[10px] font-semibold text-[#242323] shadow-2xs">
                  {item.category}
                </span>

                <div className="absolute right-3 top-3 flex items-center gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/92 backdrop-blur-md text-[#242323] shadow-xs">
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
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/92 backdrop-blur-md text-[#6B6562] shadow-xs transition hover:bg-[#F6ECEC] hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-1.5">
                <h4 className="font-semibold text-sm text-[#242323] truncate">
                  {item.name}
                </h4>

                <div className="flex items-center justify-between gap-2 text-[11px] text-[#6B6562]">
                  <span className="truncate">
                    {item.color || "Neutral"}
                    {item.season ? ` • ${item.season}` : ""}
                  </span>
                  {item.occasion && (
                    <span className="shrink-0 rounded-full bg-[#F2ECE4] px-2 py-0.5 text-[10px] font-medium text-[#242323]">
                      {item.occasion}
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242323]/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="relative grid w-full max-w-2xl grid-cols-1 sm:grid-cols-2 overflow-hidden rounded-3xl border border-[#E5DBD0] bg-white shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[3/4] bg-[#F2ECE4]">
              <img
                src={previewItem.imageUrl}
                alt={previewItem.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="rounded-full bg-[#F6ECEC] px-3 py-1 text-[11px] font-semibold text-[#A77B85]">
                    {previewItem.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    aria-label="Close preview"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DBD0] text-[#6B6562] hover:text-[#242323]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
                  {previewItem.name}
                </h3>

                <dl className="mt-5 space-y-3 border-t border-[#E5DBD0] pt-4 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#6B6562]">Color</dt>
                    <dd className="font-semibold text-[#242323]">
                      {previewItem.color || "Unspecified"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6B6562]">Season</dt>
                    <dd className="font-semibold text-[#242323]">
                      {previewItem.season || "All Season"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#6B6562]">Occasion</dt>
                    <dd className="font-semibold text-[#242323]">
                      {previewItem.occasion || "Casual"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex items-center gap-2.5 pt-4 border-t border-[#E5DBD0]">
                {onOpenRecommendations && (
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewItem(null);
                      onOpenRecommendations();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#242323] px-4 py-2.5 text-xs font-semibold text-[#F8F5F0] transition hover:bg-[#3A3737]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" />
                    <span>Style Piece</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setItemToDelete(previewItem)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C98F91]/50 bg-[#F6ECEC] px-4 py-2.5 text-xs font-semibold text-[#A77B85] transition hover:bg-red-50 hover:text-red-600"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242323]/55 backdrop-blur-sm animate-fade-in"
          onClick={resetForm}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#E5DBD0] bg-[#FDFBF8] p-6 sm:p-8 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E5DBD0]">
              <div>
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
                  Add Garment
                </h3>
                <p className="text-xs text-[#6B6562]">
                  Catalog a new piece into your closet
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                disabled={uploading}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5DBD0] bg-white text-[#6B6562] hover:text-[#242323]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#242323]">
                    Garment Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Ivory Silk Blouse"
                    required
                    className="h-11 w-full rounded-xl border border-[#D6C8B9] bg-white px-3.5 text-sm text-[#242323] outline-none transition focus:border-[#242323] focus:ring-2 focus:ring-[#C98F91]/25"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#242323]">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                    className="h-11 w-full rounded-xl border border-[#D6C8B9] bg-white px-3.5 text-sm text-[#242323] outline-none transition focus:border-[#242323]"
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
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#242323]">
                    Color Tone
                  </label>
                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="Warm Champagne, Sage..."
                    className="h-11 w-full rounded-xl border border-[#D6C8B9] bg-white px-3.5 text-sm text-[#242323] outline-none transition focus:border-[#242323] focus:ring-2 focus:ring-[#C98F91]/25"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#242323]">
                    Season
                  </label>
                  <select
                    name="season"
                    value={formData.season}
                    onChange={handleChange}
                    className="h-11 w-full rounded-xl border border-[#D6C8B9] bg-white px-3.5 text-sm text-[#242323] outline-none transition focus:border-[#242323]"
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
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#242323]">
                    Occasion
                  </label>
                  <select
                    name="occasion"
                    value={formData.occasion}
                    onChange={handleChange}
                    className="h-11 w-full rounded-xl border border-[#D6C8B9] bg-white px-3.5 text-sm text-[#242323] outline-none transition focus:border-[#242323]"
                  >
                    <option value="">Select Occasion</option>
                    <option value="Casual">Casual</option>
                    <option value="Office">Office</option>
                    <option value="Formal">Formal</option>
                    <option value="Party">Party</option>
                    <option value="Wedding">Wedding</option>
                  </select>
                </div>
              </div>

              {/* Photo Dropzone */}
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#242323]">
                  Garment Photo *
                </label>

                <div className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#D6C8B9] bg-white p-6 text-center transition hover:border-[#C98F91]">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    required={!preview}
                    className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                  />

                  {preview ? (
                    <div className="relative flex flex-col items-center">
                      <img
                        src={preview}
                        alt="Clothing Preview"
                        className="h-40 w-32 rounded-xl object-cover shadow-sm border border-[#E5DBD0]"
                      />
                      <span className="mt-2 text-xs font-medium text-[#6C765E]">
                        Photo ready. Click to replace.
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F6ECEC] text-[#C98F91]">
                        <UploadCloud className="h-6 w-6" />
                      </div>
                      <p className="text-xs font-semibold text-[#242323]">
                        Click or drop garment photo
                      </p>
                      <p className="text-[11px] text-[#6B6562]">
                        PNG, JPG, WebP up to 5MB
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E5DBD0]">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={uploading}
                  className="rounded-full border border-[#D6C8B9] bg-white px-6 py-2.5 text-xs font-semibold text-[#6B6562] hover:text-[#242323]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={uploading}
                  className="rounded-full bg-[#242323] px-7 py-2.5 text-xs font-semibold text-[#F8F5F0] shadow-sm transition hover:bg-[#3A3737] disabled:opacity-50"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#242323]/60 backdrop-blur-sm animate-fade-in"
          onClick={() => setItemToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#E5DBD0] bg-white p-6 shadow-2xl text-center space-y-4 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F6ECEC] text-[#C98F91]">
              <Trash2 className="h-5 w-5" />
            </div>
            <h3 className="font-serif-editorial text-2xl font-semibold text-[#242323]">
              Remove Garment?
            </h3>
            <p className="text-xs leading-relaxed text-[#6B6562]">
              Remove <strong className="text-[#242323]">{itemToDelete.name}</strong> from your wardrobe?
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="rounded-full border border-[#D6C8B9] bg-white px-5 py-2 text-xs font-semibold text-[#6B6562] hover:text-[#242323]"
              >
                Keep
              </button>
              <button
                type="button"
                onClick={() => confirmDelete(itemToDelete._id)}
                className="rounded-full bg-red-600 px-6 py-2 text-xs font-semibold text-white shadow-sm hover:bg-red-700"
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
