"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  MapPin,
  Image as ImageIcon,
  Info,
  Package,
  Compass,
  HelpCircle,
  Map as MapIcon,
  Search as SearchIcon,
  Check,
  Edit3,
  Eye,
  EyeOff,
} from "lucide-react";
import { getAdminBearerToken } from "@/lib/supabase/client";
import { uploadTourImage } from "@/lib/supabase/storage";
import { slugify } from "@/lib/utils";
import { INDIAN_STATE_NAMES } from "@/lib/india-locations";
import {
  Destination,
  DestinationFAQItem,
  DestinationGalleryItem,
  DestinationQuickInfoItem,
  DestinationStatus,
} from "@/types/destination";

interface TourSummary {
  id: string;
  name: string;
  slug: string;
  destination_id: string | null;
  state?: string | null;
  days: number;
  nights: number;
  price: number;
  discounted_price: number | null;
  status: string;
}

interface DestinationFormModalProps {
  isOpen: boolean;
  isEdit: boolean;
  initialDestination: Destination | null;
  allDestinations: Destination[];
  isConfigured: boolean;
  onClose: () => void;
  onSaved: (saved: Destination) => Promise<void> | void;
}

type ModalTab =
  | "basic"
  | "images"
  | "info"
  | "packages"
  | "nearby"
  | "faqs"
  | "map"
  | "seo";

const TABS: { id: ModalTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "basic", label: "Basic Info", icon: MapPin },
  { id: "images", label: "Images", icon: ImageIcon },
  { id: "info", label: "Destination Info", icon: Info },
  { id: "packages", label: "Related Packages", icon: Package },
  { id: "nearby", label: "Nearby", icon: Compass },
  { id: "faqs", label: "FAQs", icon: HelpCircle },
  { id: "map", label: "Map & Location", icon: MapIcon },
  { id: "seo", label: "SEO Settings", icon: SearchIcon },
];

function normalizeGallery(
  raw: Array<string | DestinationGalleryItem> | undefined
): DestinationGalleryItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) =>
      typeof item === "string"
        ? { url: item, alt: "", caption: "" }
        : { url: item?.url || "", alt: item?.alt || "", caption: item?.caption || "" }
    )
    .filter((item) => Boolean(item.url));
}

function normalizeFaqs(raw: DestinationFAQItem[] | undefined): DestinationFAQItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((f, idx) => ({
    question: f.question || "",
    answer: f.answer || "",
    order: typeof f.order === "number" ? f.order : idx + 1,
    active: f.active !== false,
  }));
}

function isValidHttpUrl(val: string): boolean {
  if (!val.trim()) return true;
  try {
    const u = new URL(val.trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return val.trim().startsWith("/");
  }
}

export default function DestinationFormModal({
  isOpen,
  isEdit,
  initialDestination,
  allDestinations,
  isConfigured,
  onClose,
  onSaved,
}: DestinationFormModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>("basic");
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  // Tab 1: Basic Info
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [state, setState] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<DestinationStatus>("published");

  // Tab 2: Images
  const [coverImage, setCoverImage] = useState("");
  const [coverImageAlt, setCoverImageAlt] = useState("");
  const [galleryImages, setGalleryImages] = useState<DestinationGalleryItem[]>([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");

  // Tab 3: Destination Info
  const [bestTimeToVisit, setBestTimeToVisit] = useState("");
  const [idealDuration, setIdealDuration] = useState("");
  const [attractions, setAttractions] = useState<string[]>([]);
  const [newAttraction, setNewAttraction] = useState("");
  const [highlights, setHighlights] = useState<string[]>([]);
  const [newHighlight, setNewHighlight] = useState("");
  const [quickInfo, setQuickInfo] = useState<DestinationQuickInfoItem[]>([]);
  const [newQuickLabel, setNewQuickLabel] = useState("");
  const [newQuickValue, setNewQuickValue] = useState("");

  // Tab 4: Related Packages
  const [allTours, setAllTours] = useState<TourSummary[]>([]);
  const [featuredTourIds, setFeaturedTourIds] = useState<string[]>([]);

  // Tab 5: Nearby Destinations
  const [nearbyIds, setNearbyIds] = useState<string[]>([]);
  const [nearbySearch, setNearbySearch] = useState("");

  // Tab 6: Destination FAQs
  const [faqs, setFaqs] = useState<DestinationFAQItem[]>([]);
  const [editingFaqIdx, setEditingFaqIdx] = useState<number | null>(null);
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");

  // Tab 7: Map & Location
  const [mapEnabled, setMapEnabled] = useState(true);
  const [mapHeading, setMapHeading] = useState("");
  const [mapAddress, setMapAddress] = useState("");
  const [mapEmbedUrl, setMapEmbedUrl] = useState("");
  const [mapDirectionsUrl, setMapDirectionsUrl] = useState("");

  // Tab 8: SEO Settings
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("");
  const [secondaryKeywords, setSecondaryKeywords] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [noIndex, setNoIndex] = useState(false);
  const [seoContent, setSeoContent] = useState("");

  // Initialize form state when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setActiveTab("basic");
    setEditingFaqIdx(null);
    setFaqQuestion("");
    setFaqAnswer("");

    if (isEdit && initialDestination) {
      setName(initialDestination.name);
      setSlug(initialDestination.slug);
      setState(initialDestination.state);
      setLocationLabel(initialDestination.location_label || "");
      setShortDescription(initialDestination.short_description || "");
      setDescription(initialDestination.description || "");
      setStatus(initialDestination.status);

      setCoverImage(initialDestination.cover_image || "");
      setCoverImageAlt(initialDestination.cover_image_alt || "");
      setGalleryImages(normalizeGallery(initialDestination.gallery_images));

      setBestTimeToVisit(initialDestination.best_time_to_visit || "");
      setIdealDuration(initialDestination.ideal_duration || "");
      setAttractions(
        Array.isArray(initialDestination.attractions)
          ? initialDestination.attractions.map((a) =>
              typeof a === "string" ? a : a.name || ""
            )
          : []
      );
      setHighlights(
        Array.isArray(initialDestination.highlights)
          ? initialDestination.highlights
          : []
      );
      setQuickInfo(
        Array.isArray(initialDestination.quick_info)
          ? initialDestination.quick_info
          : []
      );

      setFeaturedTourIds(
        Array.isArray(initialDestination.featured_tour_ids)
          ? initialDestination.featured_tour_ids
          : []
      );
      setNearbyIds(
        Array.isArray(initialDestination.nearby_destination_ids)
          ? initialDestination.nearby_destination_ids
          : []
      );
      setFaqs(normalizeFaqs(initialDestination.faqs));

      setMapEnabled(initialDestination.map_enabled !== false);
      setMapHeading(initialDestination.map_heading || "");
      setMapAddress(initialDestination.map_address || "");
      setMapEmbedUrl(initialDestination.map_embed_url || "");
      setMapDirectionsUrl(initialDestination.map_directions_url || "");

      setMetaTitle(initialDestination.meta_title || "");
      setMetaDescription(initialDestination.meta_description || "");
      setFocusKeyword(initialDestination.focus_keyword || "");
      setSecondaryKeywords(initialDestination.secondary_keywords || "");
      setCanonicalUrl(initialDestination.canonical_url || "");
      setOgImage(initialDestination.og_image || "");
      setNoIndex(Boolean(initialDestination.no_index));
      setSeoContent(initialDestination.seo_content || "");
    } else {
      setName("");
      setSlug("");
      setState("");
      setLocationLabel("");
      setShortDescription("");
      setDescription("");
      setStatus("published");

      setCoverImage("");
      setCoverImageAlt("");
      setGalleryImages([]);

      setBestTimeToVisit("October to March");
      setIdealDuration("4 to 6 Days");
      setAttractions(["Scenic Lakes", "Historical Forts", "Local Markets"]);
      setHighlights([]);
      setQuickInfo([]);

      setFeaturedTourIds([]);
      setNearbyIds([]);
      setFaqs([]);

      setMapEnabled(true);
      setMapHeading("");
      setMapAddress("");
      setMapEmbedUrl("");
      setMapDirectionsUrl("");

      setMetaTitle("");
      setMetaDescription("");
      setFocusKeyword("");
      setSecondaryKeywords("");
      setCanonicalUrl("");
      setOgImage("");
      setNoIndex(false);
      setSeoContent("");
    }
  }, [isOpen, isEdit, initialDestination]);

  // Load existing tours for Tab 4 (read-only)
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    async function loadTours() {
      try {
        const res = await fetch("/api/tours?limit=100", { cache: "no-store" });
        const json = await res.json();
        if (!cancelled && res.ok && json.success && Array.isArray(json.data)) {
          setAllTours(json.data as TourSummary[]);
        }
      } catch {
        // Non-blocking
      }
    }
    loadTours();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const linkedTours = useMemo(() => {
    const id = initialDestination?.id;
    return allTours.filter(
      (t) =>
        (id && t.destination_id === id) ||
        (state && (t.state || "").toLowerCase() === state.trim().toLowerCase())
    );
  }, [allTours, initialDestination?.id, state]);

  const selectableNearbyDestinations = useMemo(() => {
    const q = nearbySearch.trim().toLowerCase();
    return allDestinations.filter((d) => {
      if (initialDestination?.id && d.id === initialDestination.id) return false;
      if (d.status !== "published") return false;
      if (nearbyIds.includes(d.id)) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) || d.state.toLowerCase().includes(q)
      );
    });
  }, [allDestinations, initialDestination?.id, nearbyIds, nearbySearch]);

  const selectedNearbyList = useMemo(() => {
    return nearbyIds
      .map((id) => allDestinations.find((d) => d.id === id))
      .filter((d): d is Destination => Boolean(d));
  }, [nearbyIds, allDestinations]);

  if (!isOpen) return null;

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const { url, error } = await uploadTourImage(file, "destinations");
      if (error || !url) throw new Error(error || "Upload failed");
      setCoverImage(url);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGallery(true);
    try {
      const { url, error } = await uploadTourImage(file, "destinations");
      if (error || !url) throw new Error(error || "Gallery upload failed");
      setGalleryImages((prev) => [
        ...prev,
        { url, alt: `${name || "Destination"} view`, caption: "" },
      ]);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Gallery upload failed");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSaveFaq = () => {
    const q = faqQuestion.trim();
    const a = faqAnswer.trim();
    if (!q || !a) return;
    if (editingFaqIdx !== null) {
      setFaqs((prev) =>
        prev.map((item, idx) =>
          idx === editingFaqIdx ? { ...item, question: q, answer: a } : item
        )
      );
      setEditingFaqIdx(null);
    } else {
      setFaqs((prev) => [
        ...prev,
        { question: q, answer: a, order: prev.length + 1, active: true },
      ]);
    }
    setFaqQuestion("");
    setFaqAnswer("");
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= arr.length) return arr;
    const copy = [...arr];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    return copy;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !state.trim()) {
      setActiveTab("basic");
      alert("Please fill required fields: Destination Name & State");
      return;
    }
    if (!isValidHttpUrl(mapEmbedUrl) || !isValidHttpUrl(mapDirectionsUrl)) {
      setActiveTab("map");
      alert("Please enter valid http(s) URLs for Map Embed and Directions.");
      return;
    }
    if (!isConfigured) {
      alert("Supabase is not configured yet in .env.local");
      return;
    }

    setSaving(true);
    try {
      const adminToken = await getAdminBearerToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (adminToken) headers["Authorization"] = `Bearer ${adminToken}`;

      const finalSlug = slug.trim() || slugify(name);

      // Include any pending FAQ typed in the inputs even if "Add FAQ" wasn't clicked
      let mergedFaqs = [...faqs];
      if (faqQuestion.trim() && faqAnswer.trim()) {
        if (editingFaqIdx !== null) {
          mergedFaqs = mergedFaqs.map((item, idx) =>
            idx === editingFaqIdx
              ? { ...item, question: faqQuestion.trim(), answer: faqAnswer.trim() }
              : item
          );
        } else {
          mergedFaqs.push({
            question: faqQuestion.trim(),
            answer: faqAnswer.trim(),
            order: mergedFaqs.length + 1,
            active: true,
          });
        }
      }
      const orderedFaqs = mergedFaqs.map((f, idx) => ({
        ...f,
        order: idx + 1,
      }));

      const finalAttractions = newAttraction.trim()
        ? [...attractions, newAttraction.trim()]
        : attractions;
      const finalHighlights = newHighlight.trim()
        ? [...highlights, newHighlight.trim()]
        : highlights;
      const finalQuickInfo =
        newQuickLabel.trim() && newQuickValue.trim()
          ? [
              ...quickInfo,
              { label: newQuickLabel.trim(), value: newQuickValue.trim() },
            ]
          : quickInfo;
      const finalGallery = newGalleryUrl.trim()
        ? [...galleryImages, { url: newGalleryUrl.trim(), alt: "", caption: "" }]
        : galleryImages;

      const payload = {
        name: name.trim(),
        slug: finalSlug,
        state: state.trim(),
        short_description: shortDescription.trim() || null,
        location_label: locationLabel.trim() || null,
        description: description.trim() || null,
        cover_image: coverImage || "/images/destinations/kashmir.jpg",
        cover_image_alt: coverImageAlt.trim() || `${name.trim()} Tour Packages`,
        gallery_images: finalGallery,
        best_time_to_visit: bestTimeToVisit.trim() || null,
        ideal_duration: idealDuration.trim() || null,
        attractions: finalAttractions,
        highlights: finalHighlights,
        quick_info: finalQuickInfo,
        featured_tour_ids: featuredTourIds,
        nearby_destination_ids: nearbyIds,
        faqs: orderedFaqs,
        map_enabled: mapEnabled,
        map_heading: mapHeading.trim() || null,
        map_address: mapAddress.trim() || null,
        map_embed_url: mapEmbedUrl.trim() || null,
        map_directions_url: mapDirectionsUrl.trim() || null,
        seo_content: seoContent.trim() || null,
        meta_title: metaTitle.trim() || `${name.trim()} Tour Packages & Travel Guide | TourTripHolidays`,
        meta_description:
          metaDescription.trim() ||
          shortDescription.trim() ||
          description.trim() ||
          `Explore ${name.trim()} tour packages, attractions, and itineraries with TourTripHolidays.`,
        focus_keyword: focusKeyword.trim() || null,
        secondary_keywords: secondaryKeywords.trim() || null,
        canonical_url: canonicalUrl.trim() || null,
        og_image: ogImage.trim() || null,
        no_index: noIndex,
        status,
      };

      const endpoint =
        isEdit && initialDestination?.id
          ? `/api/destinations/${initialDestination.id}`
          : "/api/destinations";
      const res = await fetch(endpoint, {
        method: isEdit && initialDestination?.id ? "PUT" : "POST",
        headers,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || json.message || "Failed to save destination");
      }

      if (json.data) {
        await onSaved(json.data as Destination);
      }
      onClose();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to save destination");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/55 backdrop-blur-xs">
      <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-2xl border border-[#E5EAF1] shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E5EAF1] flex items-center justify-between bg-[#F8FAFC]">
          <h3 className="admin-card-heading text-[#082B50] font-display flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#F15A24]" />
            <span>
              {isEdit ? `Edit Destination: ${initialDestination?.name}` : "Add New Destination"}
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-[#172B4D] p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 8-Tab Navigation */}
        <div className="px-4 py-2.5 border-b border-[#E5EAF1] bg-white flex items-center gap-1.5 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`admin-label inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-[#082B50] text-white"
                    : "text-slate-600 hover:bg-[#EAF6FC] hover:text-[#082B50]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="admin-body p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
            {/* TAB 1: BASIC INFORMATION */}
            {activeTab === "basic" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-[#172B4D] mb-1">
                    Destination Name <span className="text-[#DC4444]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!isEdit) setSlug(slugify(e.target.value));
                    }}
                    placeholder="e.g. Srinagar"
                    className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#172B4D] mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="srinagar"
                    className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg text-[#172B4D] font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#172B4D] mb-1">
                    State / Union Territory <span className="text-[#DC4444]">*</span>
                  </label>
                  <select
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                  >
                    <option value="">Select State / Union Territory...</option>
                    {state &&
                      !INDIAN_STATE_NAMES.some(
                        (s) => s.toLowerCase() === state.trim().toLowerCase()
                      ) && <option value={state}>{state}</option>}
                    {INDIAN_STATE_NAMES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#172B4D] mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as DestinationStatus)}
                    className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#172B4D] mb-1">
                    Location Label (Optional Hero Tag)
                  </label>
                  <input
                    type="text"
                    value={locationLabel}
                    onChange={(e) => setLocationLabel(e.target.value)}
                    placeholder="e.g. Kashmir Valley · Jammu & Kashmir"
                    className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#172B4D] mb-1">
                    Short Introduction (Hero Subtitle)
                  </label>
                  <textarea
                    rows={2}
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="Concise 1-2 sentence introduction shown in the hero section..."
                    className="w-full p-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#172B4D] mb-1">
                    Full Description (About Section)
                  </label>
                  <textarea
                    rows={5}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Detailed description about the destination..."
                    className="w-full p-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: IMAGES */}
            {activeTab === "images" && (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-3">
                  <h4 className="font-bold text-[#082B50] text-sm">Cover Image</h4>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="/images/destinations/kashmir.jpg"
                      className="flex-1 h-10 px-3 bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                    />
                    <label className="h-10 px-3.5 bg-[#082B50] hover:bg-[#123F68] text-white rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-semibold shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingCover ? "Uploading..." : "Upload"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={coverImageAlt}
                    onChange={(e) => setCoverImageAlt(e.target.value)}
                    placeholder="Cover Image Alt Text (for SEO & accessibility)"
                    className="w-full h-9 px-3 bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                  />
                  {coverImage && (
                    <div className="flex items-center gap-3 pt-1">
                      <img
                        src={coverImage}
                        alt={coverImageAlt || name}
                        className="w-36 h-20 object-cover rounded-lg border border-[#DCEAF3]"
                      />
                      <button
                        type="button"
                        onClick={() => setCoverImage("")}
                        className="text-red-600 hover:underline font-semibold cursor-pointer"
                      >
                        Remove Cover
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-[#082B50] text-sm">
                      Gallery Images ({galleryImages.length})
                    </h4>
                    <label className="h-9 px-3 bg-[#082B50] hover:bg-[#123F68] text-white rounded-lg inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingGallery ? "Uploading..." : "Upload Gallery Image"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleGalleryUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newGalleryUrl}
                      onChange={(e) => setNewGalleryUrl(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 h-9 px-3 bg-white border border-[#E5EAF1] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newGalleryUrl.trim()) return;
                        setGalleryImages((prev) => [
                          ...prev,
                          { url: newGalleryUrl.trim(), alt: "", caption: "" },
                        ]);
                        setNewGalleryUrl("");
                      }}
                      className="h-9 px-3 bg-[#082B50] text-white rounded-lg font-semibold cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {galleryImages.map((img, idx) => (
                      <div
                        key={`${img.url}-${idx}`}
                        className="p-3 bg-white rounded-xl border border-[#DCEAF3] flex flex-col sm:flex-row gap-3 items-start"
                      >
                        <img
                          src={img.url}
                          alt={img.alt || `Gallery ${idx + 1}`}
                          className="w-24 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
                        />
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                          <input
                            type="text"
                            value={img.alt || ""}
                            onChange={(e) =>
                              setGalleryImages((prev) =>
                                prev.map((g, i) =>
                                  i === idx ? { ...g, alt: e.target.value } : g
                                )
                              )
                            }
                            placeholder="Alt text..."
                            className="h-8 px-2.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-lg"
                          />
                          <input
                            type="text"
                            value={img.caption || ""}
                            onChange={(e) =>
                              setGalleryImages((prev) =>
                                prev.map((g, i) =>
                                  i === idx ? { ...g, caption: e.target.value } : g
                                )
                              )
                            }
                            placeholder="Caption (optional)..."
                            className="h-8 px-2.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-lg"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                          title="Delete image"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: DESTINATION INFORMATION */}
            {activeTab === "info" && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Best Time to Visit
                    </label>
                    <input
                      type="text"
                      value={bestTimeToVisit}
                      onChange={(e) => setBestTimeToVisit(e.target.value)}
                      placeholder="e.g. April to October & Winter Snow (Dec - Feb)"
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Ideal Trip Duration
                    </label>
                    <input
                      type="text"
                      value={idealDuration}
                      onChange={(e) => setIdealDuration(e.target.value)}
                      placeholder="e.g. 4 to 6 Days"
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                </div>

                {/* Popular Attractions */}
                <div>
                  <label className="block font-bold text-[#172B4D] mb-1.5">
                    Popular Attractions
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {attractions.map((attr, idx) => (
                      <span
                        key={`${attr}-${idx}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EAF6FC] border border-[#DCEAF3] rounded-md text-[#082B50] font-semibold"
                      >
                        {attr}
                        <button
                          type="button"
                          onClick={() =>
                            setAttractions((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-slate-400 hover:text-red-500 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newAttraction}
                      onChange={(e) => setNewAttraction(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (newAttraction.trim()) {
                            setAttractions((prev) => [...prev, newAttraction.trim()]);
                            setNewAttraction("");
                          }
                        }
                      }}
                      placeholder="Add attraction (e.g. Dal Lake Shikara Ride)..."
                      className="flex-1 h-9 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newAttraction.trim()) return;
                        setAttractions((prev) => [...prev, newAttraction.trim()]);
                        setNewAttraction("");
                      }}
                      className="px-3.5 h-9 bg-[#082B50] text-white rounded-lg font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Destination Highlights */}
                <div>
                  <label className="block font-bold text-[#172B4D] mb-1.5">
                    Destination Highlights
                  </label>
                  <div className="space-y-1.5 mb-2">
                    {highlights.map((hl, idx) => (
                      <div
                        key={`${hl}-${idx}`}
                        className="flex items-center justify-between px-3 py-2 bg-[#F8FAFC] border border-[#E5EAF1] rounded-lg"
                      >
                        <span>{hl}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setHighlights((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newHighlight}
                      onChange={(e) => setNewHighlight(e.target.value)}
                      placeholder="Add key highlight..."
                      className="flex-1 h-9 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newHighlight.trim()) return;
                        setHighlights((prev) => [...prev, newHighlight.trim()]);
                        setNewHighlight("");
                      }}
                      className="px-3.5 h-9 bg-[#082B50] text-white rounded-lg font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Custom Quick Info Pairs */}
                <div>
                  <label className="block font-bold text-[#172B4D] mb-1.5">
                    Additional Quick Info Items
                  </label>
                  <div className="space-y-1.5 mb-2">
                    {quickInfo.map((qi, idx) => (
                      <div
                        key={`${qi.label}-${idx}`}
                        className="flex items-center justify-between px-3 py-2 bg-[#F8FAFC] border border-[#E5EAF1] rounded-lg"
                      >
                        <span>
                          <strong className="text-[#082B50]">{qi.label}:</strong> {qi.value}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setQuickInfo((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    <input
                      type="text"
                      value={newQuickLabel}
                      onChange={(e) => setNewQuickLabel(e.target.value)}
                      placeholder="Label (e.g. Nearest Airport)"
                      className="sm:col-span-2 h-9 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                    <input
                      type="text"
                      value={newQuickValue}
                      onChange={(e) => setNewQuickValue(e.target.value)}
                      placeholder="Value (e.g. Srinagar Airport SXR)"
                      className="sm:col-span-2 h-9 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newQuickLabel.trim() || !newQuickValue.trim()) return;
                        setQuickInfo((prev) => [
                          ...prev,
                          { label: newQuickLabel.trim(), value: newQuickValue.trim() },
                        ]);
                        setNewQuickLabel("");
                        setNewQuickValue("");
                      }}
                      className="h-9 bg-[#082B50] text-white rounded-lg font-semibold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: RELATED PACKAGES */}
            {activeTab === "packages" && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-[#EAF6FC]/70 border border-[#DCEAF3] text-[#082B50]">
                  <p className="font-bold">Automatic Destination Relationship</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Published tours linked via <code>tours.destination_id</code> or matching{" "}
                    <strong>{state || "State"}</strong> appear automatically on the destination page.
                    You can also pin additional existing packages below.
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-[#082B50] mb-2">
                    Automatically Linked Packages ({linkedTours.length})
                  </h4>
                  {linkedTours.length === 0 ? (
                    <p className="text-slate-500 italic">
                      No packages currently linked to this destination or state.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {linkedTours.map((t) => (
                        <div
                          key={t.id}
                          className="p-3 rounded-xl bg-[#F8FAFC] border border-[#DCEAF3] flex items-center justify-between"
                        >
                          <div>
                            <p className="font-bold text-[#082B50]">{t.name}</p>
                            <p className="text-[11px] text-slate-500">
                              {t.nights}N / {t.days}D · ₹{t.discounted_price || t.price} ·{" "}
                              {t.status}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50] text-[10px] font-bold">
                            Linked
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-[#082B50] mb-2">
                    Additional Selected Packages ({featuredTourIds.length})
                  </h4>
                  <div className="max-h-56 overflow-y-auto border border-[#E5EAF1] rounded-xl divide-y divide-[#E5EAF1]">
                    {allTours.map((t) => {
                      const checked = featuredTourIds.includes(t.id);
                      return (
                        <label
                          key={t.id}
                          className="flex items-center justify-between px-3 py-2.5 hover:bg-[#F8FAFC] cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setFeaturedTourIds((prev) =>
                                  checked
                                    ? prev.filter((id) => id !== t.id)
                                    : [...prev, t.id]
                                )
                              }
                            />
                            <span className="font-semibold text-[#172B4D]">{t.name}</span>
                          </div>
                          <span className="text-[11px] text-slate-500">
                            {t.nights}N/{t.days}D
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: NEARBY DESTINATIONS */}
            {activeTab === "nearby" && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-bold text-[#082B50] mb-2">
                    Selected Nearby Destinations ({selectedNearbyList.length})
                  </h4>
                  {selectedNearbyList.length === 0 ? (
                    <p className="text-slate-500 italic">
                      No nearby destinations selected. Pick from published destinations below.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {selectedNearbyList.map((d, idx) => (
                        <div
                          key={d.id}
                          className="flex items-center justify-between px-3.5 py-2.5 bg-[#EAF6FC]/60 border border-[#DCEAF3] rounded-xl"
                        >
                          <div>
                            <span className="font-bold text-[#082B50]">{d.name}</span>
                            <span className="text-slate-500 ml-2">({d.state})</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setNearbyIds((prev) => moveItem(prev, idx, -1))}
                              className="p-1 text-slate-500 hover:text-[#082B50] cursor-pointer"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setNearbyIds((prev) => moveItem(prev, idx, 1))}
                              className="p-1 text-slate-500 hover:text-[#082B50] cursor-pointer"
                              title="Move Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setNearbyIds((prev) => prev.filter((id) => id !== d.id))
                              }
                              className="p-1 text-red-500 cursor-pointer"
                              title="Remove"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-[#172B4D] mb-1">
                    Search Published Destinations
                  </label>
                  <input
                    type="text"
                    value={nearbySearch}
                    onChange={(e) => setNearbySearch(e.target.value)}
                    placeholder="Search by destination or state name..."
                    className="w-full h-9 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg mb-2"
                  />
                  <div className="max-h-48 overflow-y-auto border border-[#E5EAF1] rounded-xl divide-y divide-[#E5EAF1]">
                    {selectableNearbyDestinations.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between px-3 py-2 hover:bg-[#F8FAFC]"
                      >
                        <div>
                          <span className="font-semibold text-[#172B4D]">{d.name}</span>
                          <span className="text-slate-500 ml-2">({d.state})</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setNearbyIds((prev) => [...prev, d.id])}
                          className="px-2.5 py-1 bg-[#082B50] text-white rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: DESTINATION FAQS */}
            {activeTab === "faqs" && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-3">
                  <h4 className="font-bold text-[#082B50]">
                    {editingFaqIdx !== null ? "Edit FAQ" : "Add Destination FAQ"}
                  </h4>
                  <input
                    type="text"
                    value={faqQuestion}
                    onChange={(e) => setFaqQuestion(e.target.value)}
                    placeholder="Question (e.g. What is the best time to visit Srinagar?)"
                    className="w-full h-10 px-3 bg-white border border-[#E5EAF1] rounded-lg"
                  />
                  <textarea
                    rows={3}
                    value={faqAnswer}
                    onChange={(e) => setFaqAnswer(e.target.value)}
                    placeholder="Detailed answer..."
                    className="w-full p-3 bg-white border border-[#E5EAF1] rounded-lg"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveFaq}
                      className="px-4 py-2 bg-[#082B50] hover:bg-[#123F68] text-white rounded-lg font-bold cursor-pointer"
                    >
                      {editingFaqIdx !== null ? "Update FAQ" : "Add FAQ"}
                    </button>
                    {editingFaqIdx !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingFaqIdx(null);
                          setFaqQuestion("");
                          setFaqAnswer("");
                        }}
                        className="px-3 py-2 border border-[#E5EAF1] rounded-lg font-semibold cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  {faqs.map((f, idx) => (
                    <div
                      key={`${f.question}-${idx}`}
                      className={`p-3.5 rounded-xl border ${
                        f.active !== false
                          ? "bg-white border-[#DCEAF3]"
                          : "bg-slate-50 border-slate-200 opacity-65"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-bold text-[#082B50]">
                            {idx + 1}. {f.question}
                          </p>
                          <p className="text-slate-600 mt-1">{f.answer}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setFaqs((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, active: item.active === false } : item
                                )
                              )
                            }
                            title={f.active !== false ? "Active (click to hide)" : "Inactive"}
                            className="p-1.5 text-slate-500 hover:text-[#082B50] cursor-pointer"
                          >
                            {f.active !== false ? (
                              <Eye className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setFaqs((prev) => moveItem(prev, idx, -1))}
                            className="p-1.5 text-slate-500 hover:text-[#082B50] cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setFaqs((prev) => moveItem(prev, idx, 1))}
                            className="p-1.5 text-slate-500 hover:text-[#082B50] cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFaqIdx(idx);
                              setFaqQuestion(f.question);
                              setFaqAnswer(f.answer);
                            }}
                            className="p-1.5 text-[#082B50] cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setFaqs((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1.5 text-red-500 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 7: MAP & LOCATION */}
            {activeTab === "map" && (
              <div className="space-y-4">
                <label className="flex items-center gap-2 font-bold text-[#082B50] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mapEnabled}
                    onChange={(e) => setMapEnabled(e.target.checked)}
                  />
                  <span>Enable Map &amp; Location Section on Destination Page</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Location Heading
                    </label>
                    <input
                      type="text"
                      value={mapHeading}
                      onChange={(e) => setMapHeading(e.target.value)}
                      placeholder="e.g. Corporate Office / Srinagar Travel Desk"
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Location Name / Address
                    </label>
                    <input
                      type="text"
                      value={mapAddress}
                      onChange={(e) => setMapAddress(e.target.value)}
                      placeholder="Leave blank to use default TourTripHolidays office"
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Google Maps Embed URL (iframe src)
                    </label>
                    <input
                      type="url"
                      value={mapEmbedUrl}
                      onChange={(e) => setMapEmbedUrl(e.target.value)}
                      placeholder="https://maps.google.com/maps?q=..."
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Get Directions URL
                    </label>
                    <input
                      type="url"
                      value={mapDirectionsUrl}
                      onChange={(e) => setMapDirectionsUrl(e.target.value)}
                      placeholder="https://maps.google.com/?q=..."
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 8: SEO SETTINGS */}
            {activeTab === "seo" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-[#172B4D] mb-1">
                      SEO Title
                    </label>
                    <input
                      type="text"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      placeholder={
                        name
                          ? `${name} Tour Packages & Travel Guide | TourTripHolidays`
                          : "SEO Title"
                      }
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Meta Description
                    </label>
                    <textarea
                      rows={2}
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                      placeholder="SEO meta description..."
                      className="w-full p-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Focus Keyword
                    </label>
                    <input
                      type="text"
                      value={focusKeyword}
                      onChange={(e) => setFocusKeyword(e.target.value)}
                      placeholder="e.g. Srinagar tour packages"
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Secondary Keywords
                    </label>
                    <input
                      type="text"
                      value={secondaryKeywords}
                      onChange={(e) => setSecondaryKeywords(e.target.value)}
                      placeholder="comma separated keywords"
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Canonical URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={canonicalUrl}
                      onChange={(e) => setCanonicalUrl(e.target.value)}
                      placeholder="https://tourtripholidays.com/destinations/..."
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Open Graph Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={ogImage}
                      onChange={(e) => setOgImage(e.target.value)}
                      placeholder="Defaults to Cover Image"
                      className="w-full h-10 px-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="flex items-center gap-2 font-bold text-[#172B4D] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={noIndex}
                        onChange={(e) => setNoIndex(e.target.checked)}
                      />
                      <span>Set noindex (hide from search engines)</span>
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-[#172B4D] mb-1">
                      Destination SEO Content Section (Bottom Editorial Text)
                    </label>
                    <textarea
                      rows={5}
                      value={seoContent}
                      onChange={(e) => setSeoContent(e.target.value)}
                      placeholder="Optional rich destination travel guide / SEO paragraphs displayed above the footer..."
                      className="w-full p-3 bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-5 py-4 border-t border-[#E5EAF1] bg-[#F8FAFC] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="admin-btn-text px-4 py-2 border border-[#E5EAF1] bg-white rounded-xl text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="admin-btn-text px-5 py-2 bg-[#F15A24] hover:bg-[#d94815] text-white rounded-xl inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Destination"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
