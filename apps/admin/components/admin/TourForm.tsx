"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Plus,
  Trash2,
  X,
  Check,
  Eye,
  Save,
  Send,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  HelpCircle,
  Layers,
  Tag,
  FileText,
  DollarSign,
  ShieldAlert,
  Search,
  ExternalLink,
  BedDouble,
  Utensils,
  Car,
  Compass,
} from "lucide-react";
import Link from "next/link";
import { createClient, getAdminBearerToken } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { uploadTourImage } from "@/lib/supabase/storage";
import { slugify, formatCurrency } from "@/lib/utils";
import { INDIAN_STATE_NAMES, getCitiesForState } from "@/lib/india-locations";
import { Tour, TourItineraryDay, TourStatus, TourFAQ } from "@/types/tour";
import { Destination } from "@/types/destination";
import AiTourImageStudio from "./AiTourImageStudio";

interface TourFormProps {
  initialData?: Tour | null;
  isEdit?: boolean;
}

type FormTab =
  | "basic"
  | "destination"
  | "pricing"
  | "itinerary"
  | "highlights"
  | "policies"
  | "faqs"
  | "seo"
  | "all";

export default function TourForm({ initialData, isEdit = false }: TourFormProps) {
  const router = useRouter();
  const isConfigured = isSupabaseConfigured();

  // Active Section Tab
  const [activeTab, setActiveTab] = useState<FormTab>("basic");

  // Destination Options from DB
  const [destinations, setDestinations] = useState<Destination[]>([]);

  // 1. Basic Information
  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugAuto, setSlugAuto] = useState(!initialData?.slug);
  const [shortDescription, setShortDescription] = useState(initialData?.short_description || "");
  const [description, setDescription] = useState(initialData?.description || "");

  // 2. Tour Images
  const [coverImage, setCoverImage] = useState(initialData?.cover_image || "");
  const [galleryImages, setGalleryImages] = useState<string[]>(initialData?.gallery_images || []);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [manualGalleryUrl, setManualGalleryUrl] = useState("");
  const [aiStudioModalOpen, setAiStudioModalOpen] = useState(false);

  // 3. Destination & Category
  const [destinationId, setDestinationId] = useState(initialData?.destination_id || "");
  const [state, setState] = useState(initialData?.state || "");
  const [city, setCity] = useState(initialData?.destination?.name || "");
  const [customCitiesByState, setCustomCitiesByState] = useState<Record<string, string[]>>({});
  const [showAddCity, setShowAddCity] = useState(false);
  const [newCityName, setNewCityName] = useState("");
  const [showAddDest, setShowAddDest] = useState(false);
  const [newDestName, setNewDestName] = useState("");
  const [creatingDest, setCreatingDest] = useState(false);
  const [destFeedback, setDestFeedback] = useState("");
  const [category, setCategory] = useState(initialData?.category || "Family");
  const [tourType, setTourType] = useState(initialData?.tour_type || "Customized Tour");
  const [route, setRoute] = useState(initialData?.route || "");
  const [newRouteStop, setNewRouteStop] = useState("");
  const [targetCustomers, setTargetCustomers] = useState(initialData?.target_customers || "");
  const [newTargetCustomer, setNewTargetCustomer] = useState("");
  const [launchPriority, setLaunchPriority] = useState<string>(
    initialData?.launch_priority !== undefined && initialData?.launch_priority !== null
      ? initialData.launch_priority.toString()
      : ""
  );

  // 4. Pricing & Duration
  const [price, setPrice] = useState(initialData?.price?.toString() || "");
  const [discountedPrice, setDiscountedPrice] = useState(initialData?.discounted_price?.toString() || "");
  const [days, setDays] = useState(initialData?.days?.toString() || "5");
  const [nights, setNights] = useState(initialData?.nights?.toString() || "4");
  const [maxTravellers, setMaxTravellers] = useState(initialData?.max_travellers?.toString() || "15");
  const [minTravellers, setMinTravellers] = useState(initialData?.min_travellers?.toString() || "1");
  const [availableSeats, setAvailableSeats] = useState(initialData?.available_seats?.toString() || "20");
  const [tourAvailability, setTourAvailability] = useState(initialData?.tour_availability || "All Year Round");

  // 5. Tour Highlights
  const [highlights, setHighlights] = useState<string[]>(
    initialData?.highlights?.length
      ? initialData.highlights
      : [
          "Scenic mountain view rooms",
          "Private cab transfers throughout the tour",
          "Daily breakfast & dinner included",
        ]
  );
  const [newHighlight, setNewHighlight] = useState("");

  // 6. Day-wise Itinerary
  const [itinerary, setItinerary] = useState<TourItineraryDay[]>(
    initialData?.itinerary?.length
      ? initialData.itinerary
      : [
          {
            day: 1,
            title: "Arrival and Welcome",
            description: "Pick up from airport/railway station and transfer to hotel. Evening at leisure.",
            activities: "Airport transfer, check-in, leisure walk",
            meals: "Dinner",
            accommodation: "4-Star Hotel / Resort",
          },
          {
            day: 2,
            title: "Local Sightseeing Tour",
            description: "Full day excursion exploring famous viewpoints, historical landmarks and scenic valleys.",
            activities: "Guided sightseeing, photography",
            meals: "Breakfast & Dinner",
            accommodation: "4-Star Hotel / Resort",
          },
        ]
  );

  // 7. Inclusions & Exclusions
  const [inclusions, setInclusions] = useState<string[]>(
    initialData?.inclusions?.length
      ? initialData.inclusions
      : [
          "Accommodation in verified 3/4-star hotels",
          "Daily morning breakfast and hearty dinners",
          "Private sanitised AC vehicle for all transfers",
          "All toll tax, parking fees, driver allowance",
          "Assistance at airport/railway station",
        ]
  );
  const [newInclusion, setNewInclusion] = useState("");

  const [exclusions, setExclusions] = useState<string[]>(
    initialData?.exclusions?.length
      ? initialData.exclusions
      : [
          "Airfare / Train tickets unless explicitly booked",
          "Personal expenses like laundry, telephone calls, drinks",
          "Monument entry tickets and guide fees",
          "Any optional adventure sports or activities",
          "5% GST additional on total package cost",
        ]
  );
  const [newExclusion, setNewExclusion] = useState("");

  // 8. Additional Information (Pickup, Drop, Policies & Notes)
  const [pickupLocation, setPickupLocation] = useState(initialData?.pickup_location || "");
  const [dropLocation, setDropLocation] = useState(initialData?.drop_location || "");
  const [paymentTerms, setPaymentTerms] = useState(
    initialData?.payment_terms || "25% advance to confirm booking, balance 7 days prior to departure."
  );
  const [importantNotes, setImportantNotes] = useState(initialData?.important_notes || "");
  const [cancellationPolicy, setCancellationPolicy] = useState(
    initialData?.cancellation_policy ||
      "Free cancellation up to 15 days before departure. 50% refund between 7-14 days. Non-refundable within 7 days of trip date."
  );
  const [terms, setTerms] = useState(
    initialData?.terms ||
      "Prices are subject to seasonal availability. Valid government photo ID is required for all travellers at check-in."
  );

  // 9. Package FAQs
  const [faqs, setFaqs] = useState<TourFAQ[]>(
    Array.isArray(initialData?.faqs) ? initialData.faqs : []
  );
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  // 10. SEO Settings
  const [metaTitle, setMetaTitle] = useState(initialData?.meta_title || "");
  const [metaDescription, setMetaDescription] = useState(initialData?.meta_description || "");
  const [metaKeywords, setMetaKeywords] = useState(initialData?.meta_keywords || "");

  // 11. Publishing Settings
  const [status, setStatus] = useState<TourStatus>(initialData?.status || "published");
  const [featured, setFeatured] = useState<boolean>(initialData?.featured || false);

  // UI feedback state
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Auto-generate slug when name changes
  const handleNameChange = (val: string) => {
    setName(val);
    if (slugAuto) {
      setSlug(slugify(val));
    }
  };

  // Fetch destinations list for dropdown
  useEffect(() => {
    async function loadDestinations() {
      if (!isConfigured) return;
      try {
        const res = await fetch("/api/destinations", { cache: "no-store" });
        const json = await res.json();
        if (res.ok && json.success && Array.isArray(json.data)) {
          setDestinations(json.data as Destination[]);
        }
      } catch (err) {
        console.warn("Failed to load destinations:", err);
      }
    }
    loadDestinations();
  }, [isConfigured]);

  // Handle Cover Image Upload
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);
    setErrorMsg("");
    try {
      const res = await uploadTourImage(file, "covers");
      if (res.url) {
        setCoverImage(res.url);
      } else {
        setErrorMsg(res.error || "Failed to upload cover image");
      }
    } catch {
      setErrorMsg("Failed to upload image. Verify Supabase storage settings.");
    } finally {
      setUploadingCover(false);
    }
  };

  // Handle Gallery Images Upload
  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingGallery(true);
    setErrorMsg("");
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const res = await uploadTourImage(files[i], "gallery");
        if (res.url) uploadedUrls.push(res.url);
      }
      setGalleryImages((prev) => [...prev, ...uploadedUrls]);
    } catch {
      setErrorMsg("Error uploading gallery images");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleAddManualGalleryUrl = () => {
    if (manualGalleryUrl.trim()) {
      setGalleryImages((prev) => [...prev, manualGalleryUrl.trim()]);
      setManualGalleryUrl("");
    }
  };

  // Highlight actions
  const addHighlight = () => {
    if (newHighlight.trim()) {
      setHighlights([...highlights, newHighlight.trim()]);
      setNewHighlight("");
    }
  };
  const removeHighlight = (idx: number) => {
    setHighlights(highlights.filter((_, i) => i !== idx));
  };

  // Itinerary actions
  const addItineraryDay = () => {
    const nextDay = itinerary.length + 1;
    setItinerary([
      ...itinerary,
      {
        day: nextDay,
        title: `Day ${nextDay} Sightseeing & Excursion`,
        description: "",
        activities: "",
        meals: "Breakfast & Dinner",
        accommodation: "Hotel / Resort",
      },
    ]);
  };
  const updateItineraryDay = (index: number, field: keyof TourItineraryDay, val: any) => {
    const copy = [...itinerary];
    copy[index] = { ...copy[index], [field]: val };
    setItinerary(copy);
  };
  const removeItineraryDay = (index: number) => {
    const copy = itinerary.filter((_, i) => i !== index);
    const renumbered = copy.map((item, idx) => ({ ...item, day: idx + 1 }));
    setItinerary(renumbered);
  };

  // Inclusions / Exclusions
  const addInclusion = () => {
    if (newInclusion.trim()) {
      setInclusions([...inclusions, newInclusion.trim()]);
      setNewInclusion("");
    }
  };
  const removeInclusion = (idx: number) => {
    setInclusions(inclusions.filter((_, i) => i !== idx));
  };
  const addExclusion = () => {
    if (newExclusion.trim()) {
      setExclusions([...exclusions, newExclusion.trim()]);
      setNewExclusion("");
    }
  };
  const removeExclusion = (idx: number) => {
    setExclusions(exclusions.filter((_, i) => i !== idx));
  };

  // FAQ Actions
  const addFaq = () => {
    if (newFaqQ.trim() && newFaqA.trim()) {
      setFaqs([...faqs, { question: newFaqQ.trim(), answer: newFaqA.trim(), order: faqs.length + 1 }]);
      setNewFaqQ("");
      setNewFaqA("");
    }
  };
  const updateFaq = (index: number, field: "question" | "answer", val: string) => {
    const copy = [...faqs];
    copy[index] = { ...copy[index], [field]: val };
    setFaqs(copy);
  };
  const removeFaq = (index: number) => {
    setFaqs(faqs.filter((_, i) => i !== index));
  };
  const moveFaq = (index: number, direction: "up" | "down") => {
    if ((direction === "up" && index === 0) || (direction === "down" && index === faqs.length - 1)) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const copy = [...faqs];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;
    setFaqs(copy);
  };

  // Form submission handler
  const handleSubmit = async (targetStatus?: TourStatus) => {
    setErrorMsg("");
    setSuccessMsg("");

    if (!name.trim()) {
      setErrorMsg("Please enter a Tour Package Name");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (!price || isNaN(Number(price))) {
      setErrorMsg("Please enter a valid numeric Price per person");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const finalStatus = targetStatus || status;
    setSubmitting(true);

    const pendingStops = newRouteStop
      .split(/\s*(?:→|->)\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    const finalRoute = [...routeStops, ...pendingStops].join(" → ");

    const pendingTargets = newTargetCustomer
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const finalTargets = Array.from(new Set([...targetCustomerList, ...pendingTargets])).join(", ");

    const payload = {
      name: name.trim(),
      slug: slug.trim() || slugify(name),
      short_description: shortDescription.trim(),
      description: description.trim(),
      destination_id: destinationId || null,
      state: state.trim(),
      category,
      tour_type: tourType,
      route: finalRoute || null,
      target_customers: finalTargets || null,
      launch_priority: launchPriority ? Number(launchPriority) : null,
      cover_image: coverImage.trim(),
      gallery_images: galleryImages,
      price: Number(price),
      discounted_price: discountedPrice ? Number(discountedPrice) : null,
      days: Number(days) || 1,
      nights: Number(nights) || 0,
      max_travellers: Number(maxTravellers) || 15,
      min_travellers: Number(minTravellers) || 1,
      available_seats: Number(availableSeats) || 20,
      tour_availability: tourAvailability,
      highlights,
      itinerary,
      inclusions,
      exclusions,
      pickup_location: pickupLocation.trim() || null,
      drop_location: dropLocation.trim() || null,
      cancellation_policy: cancellationPolicy,
      payment_terms: paymentTerms.trim() || null,
      terms,
      important_notes: importantNotes.trim() || null,
      faqs,
      meta_title: metaTitle || name,
      meta_description: metaDescription || shortDescription,
      meta_keywords: metaKeywords,
      status: finalStatus,
      featured,
      updated_at: new Date().toISOString(),
    };

    if (!isConfigured) {
      setSuccessMsg("Tour updated successfully in local session!");
      setTimeout(() => router.push("/admin/tours"), 1000);
      setSubmitting(false);
      return;
    }

    try {
      const supabase = createClient();
      const adminToken = await getAdminBearerToken();
      const authHeaders: Record<string, string> = { "Content-Type": "application/json" };
      if (adminToken) {
        authHeaders["Authorization"] = `Bearer ${adminToken}`;
      }

      if (isEdit && initialData?.id) {
        const res = await fetch(`/api/tours/${initialData.id}`, {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          if (res.status >= 400 && res.status < 500) {
            throw new Error(json.error || json.message || "Failed to update tour package");
          }
          const fallbackPayload: Record<string, any> = { ...payload };
          delete fallbackPayload.faqs;
          delete fallbackPayload.route;
          delete fallbackPayload.target_customers;
          delete fallbackPayload.launch_priority;
          const { error } = await supabase
            .from("tours")
            .update(fallbackPayload)
            .eq("id", initialData.id);
          if (error) throw new Error(json.error || error.message);
        }
        setSuccessMsg("Tour package successfully updated!");
      } else {
        const res = await fetch("/api/tours", {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          if (res.status >= 400 && res.status < 500) {
            throw new Error(json.error || json.message || "Failed to create tour package");
          }
          const fallbackPayload: Record<string, any> = { ...payload };
          delete fallbackPayload.faqs;
          delete fallbackPayload.route;
          delete fallbackPayload.target_customers;
          delete fallbackPayload.launch_priority;
          const { error } = await supabase.from("tours").insert([fallbackPayload]);
          if (error) throw new Error(json.error || error.message);
        }
        setSuccessMsg("New tour package successfully created!");
      }
      setTimeout(() => router.push("/admin/tours"), 1000);
    } catch (err: any) {
      console.error("Save tour error:", err);
      setErrorMsg(err.message || "Failed to save tour package to database");
    } finally {
      setSubmitting(false);
    }
  };

  // Sub-tabs list matching Section 13 UI Kit
  const tabList = [
    { id: "basic", label: "Basic Details", icon: FileText },
    { id: "destination", label: "Destination & Category", icon: MapPin },
    { id: "pricing", label: "Pricing & Duration", icon: DollarSign },
    { id: "itinerary", label: "Itinerary & Hotels", icon: Calendar },
    { id: "highlights", label: "Highlights & Inclusions", icon: Sparkles },
    { id: "policies", label: "Logistics & Policies", icon: ShieldAlert },
    { id: "faqs", label: "FAQs", icon: HelpCircle },
    { id: "seo", label: "SEO & Publishing", icon: Search },
    { id: "all", label: "View All Sections", icon: Layers },
  ];

  const currentDestObj = destinations.find((d) => d.id === destinationId);
  const displayDestName = currentDestObj?.name || city || state || "Incredible India";

  const availableStates = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const s of INDIAN_STATE_NAMES) {
      map.set(s.toLowerCase(), s);
    }
    for (const d of destinations) {
      if (d.state?.trim()) {
        const key = d.state.trim().toLowerCase();
        if (!map.has(key)) map.set(key, d.state.trim());
      }
    }
    if (state.trim()) {
      const key = state.trim().toLowerCase();
      if (!map.has(key)) map.set(key, state.trim());
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [destinations, state]);

  const filteredDestinations = React.useMemo(() => {
    const normalizedState = state.trim().toLowerCase();
    if (!normalizedState) return destinations;
    return destinations.filter(
      (d) => (d.state || "").trim().toLowerCase() === normalizedState
    );
  }, [destinations, state]);

  const availableCities = React.useMemo(() => {
    const map = new Map<string, string>();
    const addCity = (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (!map.has(key)) map.set(key, trimmed);
    };
    for (const c of getCitiesForState(state)) addCity(c);
    for (const d of filteredDestinations) addCity(d.name);
    for (const c of customCitiesByState[state] || []) addCity(c);
    if (city.trim()) addCity(city);
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [state, filteredDestinations, customCitiesByState, city]);

  const handleStateChange = (nextState: string) => {
    setState(nextState);
    setDestFeedback("");
    setShowAddCity(false);
    setShowAddDest(false);
    if (destinationId) {
      const selected = destinations.find((d) => d.id === destinationId);
      if (
        selected?.state &&
        nextState.trim() &&
        selected.state.trim().toLowerCase() !== nextState.trim().toLowerCase()
      ) {
        setDestinationId("");
      }
    }
    if (nextState.trim().toLowerCase() !== state.trim().toLowerCase()) {
      setCity("");
    }
  };

  const handleCitySelect = (nextCity: string) => {
    setCity(nextCity);
    setDestFeedback("");
    if (!nextCity) return;
    const match = filteredDestinations.find(
      (d) => d.name.trim().toLowerCase() === nextCity.trim().toLowerCase()
    );
    if (match) {
      setDestinationId(match.id);
    }
  };

  const handleAddCustomCity = () => {
    const trimmed = newCityName.trim();
    if (!trimmed) return;
    const stateKey = state.trim() || "Other";
    setCustomCitiesByState((prev) => ({
      ...prev,
      [stateKey]: [...(prev[stateKey] || []), trimmed],
    }));
    handleCitySelect(trimmed);
    setNewCityName("");
    setShowAddCity(false);
  };

  const handleCreateDestination = async () => {
    const targetName = (newDestName || city).trim();
    const targetState = state.trim();
    if (!targetName) {
      setDestFeedback("Please enter a destination name.");
      return;
    }
    if (!targetState) {
      setDestFeedback("Please select a State / Region first.");
      return;
    }

    setCreatingDest(true);
    setDestFeedback("");
    try {
      if (!isConfigured) {
        const localDest: Destination = {
          id: `local-${Date.now()}`,
          name: targetName,
          slug: slugify(targetName),
          state: targetState,
          description: null,
          cover_image: null,
          gallery_images: [],
          best_time_to_visit: null,
          attractions: [],
          meta_title: null,
          meta_description: null,
          status: "published",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setDestinations((prev) => [...prev, localDest]);
        setDestinationId(localDest.id);
        setCity(targetName);
        setNewDestName("");
        setShowAddDest(false);
        setDestFeedback(`Added "${targetName}" under ${targetState}.`);
        return;
      }

      const adminToken = await getAdminBearerToken();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (adminToken) headers["Authorization"] = `Bearer ${adminToken}`;

      const res = await fetch("/api/destinations", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: targetName,
          slug: slugify(targetName),
          state: targetState,
          status: "published",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || json.message || "Failed to add destination");
      }

      const created = json.data as Destination;
      setDestinations((prev) =>
        prev.some((d) => d.id === created.id) ? prev : [...prev, created]
      );
      setDestinationId(created.id);
      setCity(created.name);
      setNewDestName("");
      setShowAddDest(false);
      setDestFeedback(`Added "${created.name}" to ${targetState} destinations.`);
    } catch (err: unknown) {
      setDestFeedback(
        err instanceof Error ? err.message : "Could not create destination"
      );
    } finally {
      setCreatingDest(false);
    }
  };

  const routeStops = React.useMemo(
    () =>
      route
        .split(/\s*(?:→|->)\s*/)
        .map((s) => s.trim())
        .filter(Boolean),
    [route]
  );

  const handleAddRouteStop = () => {
    const incoming = newRouteStop
      .split(/\s*(?:→|->)\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    setRoute([...routeStops, ...incoming].join(" → "));
    setNewRouteStop("");
  };

  const handleRemoveRouteStop = (idx: number) => {
    setRoute(routeStops.filter((_, i) => i !== idx).join(" → "));
  };

  const targetCustomerList = React.useMemo(
    () =>
      targetCustomers
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [targetCustomers]
  );

  const handleAddTargetCustomer = () => {
    const incoming = newTargetCustomer
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    const existingLower = new Set(targetCustomerList.map((s) => s.toLowerCase()));
    const merged = [...targetCustomerList];
    for (const item of incoming) {
      if (!existingLower.has(item.toLowerCase())) {
        existingLower.add(item.toLowerCase());
        merged.push(item);
      }
    }
    setTargetCustomers(merged.join(", "));
    setNewTargetCustomer("");
  };

  const handleRemoveTargetCustomer = (idx: number) => {
    setTargetCustomers(targetCustomerList.filter((_, i) => i !== idx).join(", "));
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto pb-32 font-sans space-y-6">
      {/* ===================================================================
          TOP BAR: Breadcrumb, Page Title & Top Actions
          =================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-[#E5EAF1] shadow-xs">
        <div className="flex items-center gap-3.5">
          <Link
            href="/admin/tours"
            className="p-2.5 rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] text-[#64748B] hover:text-[#082B50] hover:bg-slate-100 transition-colors cursor-pointer"
            title="Back to Tour Catalog"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-[#082B50] font-display">
                {isEdit ? "Edit Tour Package" : "Add New Package"}
              </h1>
              <span
                className={`text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full ${
                  status === "published"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {status}
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Fill out package details on the left and manage media uploads on the right.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/tours"
            className="px-4 py-2.5 text-xs font-bold rounded-xl border border-[#E5EAF1] bg-white text-[#64748B] hover:bg-[#F8FAFC] transition-colors"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={() => handleSubmit("draft")}
            disabled={submitting}
            className="px-4 py-2.5 text-xs font-bold rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] text-[#082B50] hover:bg-slate-100 transition-all cursor-pointer shadow-2xs"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit("published")}
            disabled={submitting}
            className="px-5 py-2.5 text-xs font-bold rounded-xl bg-[#F04B16] hover:bg-[#d94012] text-white shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            {submitting ? (
              <Clock className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{isEdit ? "Update Package" : "Save Package"}</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 shadow-2xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 shadow-2xs">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {/* ===================================================================
          TWO-COLUMN MAIN LAYOUT (Section 13 Reference Architecture)
          - Left: Form fields & Content sections (65-70% width)
          - Right: Sticky Image Uploads & Previews (30-35% width)
          =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* =================================================================
            LEFT SECTION – PACKAGE CONTENT (lg:col-span-7 xl:col-span-8)
            ================================================================= */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Sub-Tabs Pill Navigation Bar (Matching Section 13 UI Kit) */}
          <div className="bg-white rounded-2xl border border-[#E5EAF1] p-2 shadow-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
              {tabList.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as FormTab)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                      isActive
                        ? "bg-[#082B50] text-white shadow-xs"
                        : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082B50]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1. BASIC DETAILS */}
          {(activeTab === "basic" || activeTab === "all") && (
            <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-[#E5EAF1] pb-3">
                <h2 className="text-sm font-bold text-[#082B50] font-display flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[10px] font-bold flex items-center justify-center">
                    1
                  </span>
                  <span>Basic Details</span>
                </h2>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Package title, URL slug, and tour overviews
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Package Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kashmir Delight 5 Nights / 6 Days"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#082B50]/20 focus:border-[#082B50] transition-all font-medium"
                  />
                </div>

                <div className="md:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-[#172B4D]">
                      URL Slug <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setSlugAuto(!slugAuto)}
                      className="text-[11px] text-[#082B50] font-semibold hover:underline"
                    >
                      {slugAuto ? "Switch to Manual Slug" : "Switch to Auto Slug"}
                    </button>
                  </div>
                  <div className="flex items-center">
                    <span className="inline-flex items-center px-3.5 h-11 rounded-l-xl border border-r-0 border-[#E5EAF1] bg-[#F1F5F9] text-xs text-slate-500 font-mono">
                      /tours/
                    </span>
                    <input
                      type="text"
                      value={slug}
                      disabled={slugAuto}
                      onChange={(e) => setSlug(slugify(e.target.value))}
                      className="flex-1 h-11 px-3 text-xs bg-[#F8FAFC] disabled:bg-slate-100 border border-[#E5EAF1] rounded-r-xl text-[#172B4D] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#082B50]/20 focus:border-[#082B50] font-mono font-medium"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Short Description / Subtitle
                  </label>
                  <input
                    type="text"
                    placeholder="Brief 1-2 line summary displayed under the title"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#082B50]/20 focus:border-[#082B50]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Full Package Description
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Detailed narrative about the trip, landscapes, hospitality, and experiences..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#082B50]/20 focus:border-[#082B50] leading-relaxed"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 2. DESTINATION & CATEGORY */}
          {(activeTab === "destination" || activeTab === "all") && (
            <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-[#E5EAF1] pb-3">
                <h2 className="admin-section-heading text-[#082B50] font-display flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[11px] font-bold flex items-center justify-center">
                    2
                  </span>
                  <span>Destination & Category</span>
                </h2>
                <p className="admin-helper text-[#64748B] mt-0.5">
                  Location mapping and holiday style classification
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="admin-label block text-[#172B4D] mb-1">
                    State / Region
                  </label>
                  <select
                    value={state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="admin-input w-full h-11 px-3 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] focus:bg-white focus:outline-hidden"
                  >
                    <option value="">Select State / Region...</option>
                    {availableStates.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-bold text-[#172B4D]">
                      Destination Location
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddDest((prev) => !prev);
                        if (!newDestName && city) setNewDestName(city);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F15A24] hover:text-[#d94815] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{showAddDest ? "Cancel" : "Add Option"}</span>
                    </button>
                  </div>
                  <select
                    value={destinationId}
                    onChange={(e) => {
                      setDestinationId(e.target.value);
                      const selected = destinations.find((d) => d.id === e.target.value);
                      if (selected?.state) setState(selected.state);
                      if (selected?.name) setCity(selected.name);
                    }}
                    className="w-full h-11 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-medium focus:bg-white focus:outline-hidden"
                  >
                    <option value="">
                      {state
                        ? filteredDestinations.length > 0
                          ? `Select Destination in ${state}...`
                          : `No saved destinations in ${state}`
                        : "Select Destination..."}
                    </option>
                    {filteredDestinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} {!state && d.state ? `(${d.state})` : ""}
                      </option>
                    ))}
                  </select>
                  {showAddDest && (
                    <div className="mt-2 flex items-center gap-1.5">
                      <input
                        type="text"
                        placeholder={
                          state
                            ? `New destination in ${state}...`
                            : "Select State first..."
                        }
                        value={newDestName}
                        onChange={(e) => setNewDestName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleCreateDestination();
                          }
                        }}
                        className="flex-1 h-9 px-3 text-xs bg-white border border-[#DCEAF3] rounded-lg text-[#172B4D] focus:outline-hidden focus:border-[#082B50]"
                      />
                      <button
                        type="button"
                        disabled={creatingDest}
                        onClick={handleCreateDestination}
                        className="h-9 px-3 rounded-lg bg-[#082B50] hover:bg-[#123F68] disabled:opacity-50 text-white text-xs font-bold cursor-pointer shrink-0"
                      >
                        {creatingDest ? "..." : "Add"}
                      </button>
                    </div>
                  )}
                  {destFeedback && (
                    <p className="mt-1 text-[11px] font-medium text-[#082B50]">
                      {destFeedback}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-bold text-[#172B4D]">
                      City
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowAddCity((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F15A24] hover:text-[#d94815] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{showAddCity ? "Cancel" : "Add City"}</span>
                    </button>
                  </div>
                  <select
                    value={city}
                    onChange={(e) => handleCitySelect(e.target.value)}
                    disabled={!state && availableCities.length === 0}
                    className="w-full h-11 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-medium focus:bg-white focus:outline-hidden disabled:opacity-60"
                  >
                    <option value="">
                      {state
                        ? `Select City in ${state}...`
                        : "Select State first..."}
                    </option>
                    {availableCities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {showAddCity && (
                    <div className="mt-2 flex items-center gap-1.5">
                      <input
                        type="text"
                        placeholder={
                          state ? `Add city in ${state}...` : "Enter city name..."
                        }
                        value={newCityName}
                        onChange={(e) => setNewCityName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddCustomCity();
                          }
                        }}
                        className="flex-1 h-9 px-3 text-xs bg-white border border-[#DCEAF3] rounded-lg text-[#172B4D] focus:outline-hidden focus:border-[#082B50]"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomCity}
                        className="h-9 px-3 rounded-lg bg-[#082B50] hover:bg-[#123F68] text-white text-xs font-bold cursor-pointer shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Package Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-11 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-medium focus:bg-white focus:outline-hidden"
                  >
                    <option value="Family">Family Holiday</option>
                    <option value="Honeymoon">Honeymoon Special</option>
                    <option value="Adventure">Adventure & Trekking</option>
                    <option value="Spiritual">Spiritual & Pilgrimage</option>
                    <option value="Cultural">Heritage & Cultural</option>
                    <option value="Hill Station">Hill Station</option>
                    <option value="Luxury">Luxury Holiday</option>
                    <option value="Wildlife">Wildlife Safari</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Tour Type
                  </label>
                  <select
                    value={tourType}
                    onChange={(e) => setTourType(e.target.value)}
                    className="w-full h-11 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-medium focus:bg-white focus:outline-hidden"
                  >
                    <option value="Customized Tour">Customized Tour</option>
                    <option value="Private Tour">Private Tour</option>
                    <option value="Group Tour">Group Tour</option>
                    <option value="Fixed Departure">Fixed Departure</option>
                    <option value="Weekend Getaway">Weekend Getaway</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Travel Route / Stops Sequence
                  </label>
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-h-11 px-3 py-1.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl flex flex-wrap items-center gap-1.5 focus-within:bg-white focus-within:border-[#082B50]">
                      {routeStops.map((stop, idx) => (
                        <React.Fragment key={`${stop}-${idx}`}>
                          {idx > 0 && (
                            <span className="text-xs font-bold text-slate-400">→</span>
                          )}
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#EAF6FC] border border-[#DCEAF3] text-xs font-semibold text-[#082B50]">
                            <span>{stop}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveRouteStop(idx)}
                              aria-label={`Remove ${stop}`}
                              className="text-slate-400 hover:text-red-500 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        </React.Fragment>
                      ))}
                      <input
                        type="text"
                        placeholder={
                          routeStops.length === 0
                            ? "e.g. Srinagar → Gulmarg → Pahalgam"
                            : "Add next stop..."
                        }
                        value={newRouteStop}
                        onChange={(e) => setNewRouteStop(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddRouteStop();
                          }
                        }}
                        className="flex-1 min-w-[140px] h-7 px-1 text-xs bg-transparent text-[#172B4D] focus:outline-hidden font-medium"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddRouteStop}
                      className="h-11 px-4 rounded-xl bg-[#082B50] hover:bg-[#123F68] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Ideal Travellers / Target Customer Segment
                  </label>
                  <div className="flex items-start gap-2">
                    <div className="flex-1 min-h-11 px-3 py-1.5 bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl flex flex-wrap items-center gap-1.5 focus-within:bg-white focus-within:border-[#082B50]">
                      {targetCustomerList.map((seg, idx) => (
                        <span
                          key={`${seg}-${idx}`}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF6FC] border border-[#DCEAF3] text-xs font-semibold text-[#082B50]"
                        >
                          <span>{seg}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTargetCustomer(idx)}
                            aria-label={`Remove ${seg}`}
                            className="text-slate-400 hover:text-red-500 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                      <input
                        type="text"
                        placeholder={
                          targetCustomerList.length === 0
                            ? "e.g. Couples, honeymooners, nature lovers, photographers"
                            : "Add segment..."
                        }
                        value={newTargetCustomer}
                        onChange={(e) => setNewTargetCustomer(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddTargetCustomer();
                          }
                        }}
                        className="flex-1 min-w-[160px] h-7 px-1 text-xs bg-transparent text-[#172B4D] focus:outline-hidden"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddTargetCustomer}
                      className="h-11 px-4 rounded-xl bg-[#082B50] hover:bg-[#123F68] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. PRICING & DURATION */}
          {(activeTab === "pricing" || activeTab === "all") && (
            <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-[#E5EAF1] pb-3">
                <h2 className="text-sm font-bold text-[#082B50] font-display flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[10px] font-bold flex items-center justify-center">
                    3
                  </span>
                  <span>Pricing & Duration</span>
                </h2>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Package rates, day/night count, and seat capacities
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Regular Price (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 18999"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-bold focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Discounted Price (₹)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 14999 (optional)"
                    value={discountedPrice}
                    onChange={(e) => setDiscountedPrice(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-bold focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-bold focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Duration (Nights)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={nights}
                    onChange={(e) => setNights(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-bold focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Min Travellers
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={minTravellers}
                    onChange={(e) => setMinTravellers(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Max Travellers
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={maxTravellers}
                    onChange={(e) => setMaxTravellers(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Available Seats
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={availableSeats}
                    onChange={(e) => setAvailableSeats(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Tour Availability
                  </label>
                  <select
                    value={tourAvailability}
                    onChange={(e) => setTourAvailability(e.target.value)}
                    className="w-full h-11 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-medium focus:bg-white focus:outline-hidden"
                  >
                    <option value="All Year Round">All Year Round</option>
                    <option value="Summer Season">Summer Season (Apr - Jun)</option>
                    <option value="Monsoon Special">Monsoon Special (Jul - Sep)</option>
                    <option value="Winter Season">Winter Season (Oct - Mar)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 4. DAY-WISE ITINERARY & HOTELS */}
          {(activeTab === "itinerary" || activeTab === "all") && (
            <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-[#E5EAF1] pb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#082B50] font-display flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[10px] font-bold flex items-center justify-center">
                      4
                    </span>
                    <span>Day-wise Itinerary & Accommodations ({itinerary.length} Days)</span>
                  </h2>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Schedule day titles, descriptions, included meals, and hotels/stays
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addItineraryDay}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#082B50] text-white text-xs font-bold hover:bg-[#123F68] transition-colors cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Day {itinerary.length + 1}</span>
                </button>
              </div>

              <div className="space-y-4">
                {itinerary.map((dayItem, index) => (
                  <div
                    key={index}
                    className="p-4 sm:p-5 rounded-2xl border border-[#E5EAF1] bg-[#F8FAFC] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#082B50] px-3 py-1 rounded-lg bg-white border border-[#E5EAF1] shadow-2xs">
                        Day {dayItem.day}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItineraryDay(index)}
                        className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 cursor-pointer font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Day</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold text-[#172B4D] mb-1">
                          Day Title
                        </label>
                        <input
                          type="text"
                          value={dayItem.title}
                          onChange={(e) => updateItineraryDay(index, "title", e.target.value)}
                          placeholder="e.g. Arrival in Srinagar & Dal Lake Shikara Ride"
                          className="w-full h-10 px-3 text-xs bg-white border border-[#E5EAF1] rounded-xl text-[#172B4D] font-medium"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-bold text-[#172B4D] mb-1">
                          Day Sightseeing & Experience Details
                        </label>
                        <textarea
                          rows={2}
                          value={dayItem.description}
                          onChange={(e) => updateItineraryDay(index, "description", e.target.value)}
                          placeholder="What visitors will see and do on this day"
                          className="w-full p-2.5 text-xs bg-white border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#172B4D] mb-1">
                          Meals Included
                        </label>
                        <input
                          type="text"
                          value={dayItem.meals || ""}
                          onChange={(e) => updateItineraryDay(index, "meals", e.target.value)}
                          placeholder="e.g. Breakfast & Dinner"
                          className="w-full h-10 px-3 text-xs bg-white border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#172B4D] mb-1">
                          Hotel / Stay Accommodation
                        </label>
                        <input
                          type="text"
                          value={dayItem.accommodation || ""}
                          onChange={(e) => updateItineraryDay(index, "accommodation", e.target.value)}
                          placeholder="e.g. Deluxe Kashmiri Houseboat / 4-Star Resort"
                          className="w-full h-10 px-3 text-xs bg-white border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. HIGHLIGHTS & INCLUSIONS */}
          {(activeTab === "highlights" || activeTab === "all") && (
            <div className="space-y-6">
              {/* Highlights */}
              <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
                <div className="border-b border-[#E5EAF1] pb-3">
                  <h2 className="text-sm font-bold text-[#082B50] font-display flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[10px] font-bold flex items-center justify-center">
                      5
                    </span>
                    <span>Tour Highlights</span>
                  </h2>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Standout features, signature viewpoints, and premium experiences
                  </p>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 1-Hour Shikara ride on Dal Lake at sunset"
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addHighlight();
                      }
                    }}
                    className="flex-1 h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                  />
                  <button
                    type="button"
                    onClick={addHighlight}
                    className="px-4 h-11 bg-[#082B50] text-white text-xs font-bold rounded-xl hover:bg-[#123F68] transition-colors cursor-pointer"
                  >
                    Add Highlight
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {highlights.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] text-xs font-semibold text-[#082B50]"
                    >
                      <Sparkles className="w-3 h-3 text-[#F04B16]" />
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => removeHighlight(idx)}
                        className="text-slate-400 hover:text-red-500 cursor-pointer ml-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Inclusions & Exclusions */}
              <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
                <div className="border-b border-[#E5EAF1] pb-3">
                  <h2 className="text-sm font-bold text-[#082B50] font-display flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[10px] font-bold flex items-center justify-center">
                      6
                    </span>
                    <span>Inclusions & Exclusions</span>
                  </h2>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Clear boundaries on what is covered and not covered in price
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Inclusions */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Package Inclusions</span>
                    </h3>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add inclusion item..."
                        value={newInclusion}
                        onChange={(e) => setNewInclusion(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addInclusion();
                          }
                        }}
                        className="flex-1 h-9 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                      />
                      <button
                        type="button"
                        onClick={addInclusion}
                        className="px-3 h-9 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition-colors cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                    <ul className="space-y-1.5 max-h-48 overflow-y-auto">
                      {inclusions.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] text-xs text-[#172B4D]"
                        >
                          <span className="truncate">{item}</span>
                          <button
                            type="button"
                            onClick={() => removeInclusion(idx)}
                            className="text-slate-400 hover:text-red-500 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Exclusions */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-red-600 flex items-center gap-1.5">
                      <X className="w-4 h-4 stroke-[3]" />
                      <span>Package Exclusions</span>
                    </h3>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add exclusion item..."
                        value={newExclusion}
                        onChange={(e) => setNewExclusion(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addExclusion();
                          }
                        }}
                        className="flex-1 h-9 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                      />
                      <button
                        type="button"
                        onClick={addExclusion}
                        className="px-3 h-9 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 transition-colors cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                    <ul className="space-y-1.5 max-h-48 overflow-y-auto">
                      {exclusions.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] text-xs text-[#172B4D]"
                        >
                          <span className="truncate">{item}</span>
                          <button
                            type="button"
                            onClick={() => removeExclusion(idx)}
                            className="text-slate-400 hover:text-red-500 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 6. POLICIES & LOGISTICS */}
          {(activeTab === "policies" || activeTab === "all") && (
            <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-[#E5EAF1] pb-3">
                <h2 className="text-sm font-bold text-[#082B50] font-display flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[10px] font-bold flex items-center justify-center">
                    7
                  </span>
                  <span>Logistics, Policies & Terms</span>
                </h2>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Arrival pickup points, cancellation policies, and travel terms
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Pickup Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Srinagar Airport (SXR)"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Drop Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Srinagar Airport (SXR)"
                    value={dropLocation}
                    onChange={(e) => setDropLocation(e.target.value)}
                    className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Cancellation Policy
                  </label>
                  <textarea
                    rows={3}
                    value={cancellationPolicy}
                    onChange={(e) => setCancellationPolicy(e.target.value)}
                    className="w-full p-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Payment Terms
                  </label>
                  <textarea
                    rows={3}
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full p-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    General Terms & Conditions
                  </label>
                  <textarea
                    rows={3}
                    value={terms}
                    onChange={(e) => setTerms(e.target.value)}
                    className="w-full p-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Important Notes & Travel Advisories
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Altitude guidelines, SIM card rules, mountain pass clearances..."
                    value={importantNotes}
                    onChange={(e) => setImportantNotes(e.target.value)}
                    className="w-full p-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 7. PACKAGE FAQS */}
          {(activeTab === "faqs" || activeTab === "all") && (
            <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
              <div className="border-b border-[#E5EAF1] pb-3">
                <h2 className="text-sm font-bold text-[#082B50] font-display flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[10px] font-bold flex items-center justify-center">
                    8
                  </span>
                  <span>Package FAQs ({faqs.length})</span>
                </h2>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  Frequently asked questions specifically for this package
                </p>
              </div>

              {/* Add New FAQ Form */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-3">
                <span className="text-xs font-bold text-[#082B50] block">Add New FAQ</span>
                <input
                  type="text"
                  placeholder="e.g. Is Dal Lake houseboat stay included in this package?"
                  value={newFaqQ}
                  onChange={(e) => setNewFaqQ(e.target.value)}
                  className="w-full h-10 px-3 text-xs bg-white border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                />
                <textarea
                  rows={2}
                  placeholder="Clear and informative answer..."
                  value={newFaqA}
                  onChange={(e) => setNewFaqA(e.target.value)}
                  className="w-full p-2.5 text-xs bg-white border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={addFaq}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#082B50] hover:bg-[#123F68] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add FAQ</span>
                  </button>
                </div>
              </div>

              {/* Existing FAQs */}
              {faqs.length > 0 && (
                <div className="space-y-3 mt-4">
                  {faqs.map((faqItem, fIdx) => (
                    <div
                      key={fIdx}
                      className="p-3.5 rounded-xl border border-[#E5EAF1] bg-white shadow-2xs space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#082B50]">
                          Question #{fIdx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={fIdx === 0}
                            onClick={() => moveFaq(fIdx, "up")}
                            className="p-1 rounded text-slate-500 hover:text-[#082B50] hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={fIdx === faqs.length - 1}
                            onClick={() => moveFaq(fIdx, "down")}
                            className="p-1 rounded text-slate-500 hover:text-[#082B50] hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFaq(fIdx)}
                            className="p-1 rounded text-red-500 hover:bg-red-50 cursor-pointer"
                            title="Remove FAQ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={faqItem.question}
                        onChange={(e) => updateFaq(fIdx, "question", e.target.value)}
                        className="w-full h-9 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-lg text-[#172B4D] font-medium"
                      />
                      <textarea
                        rows={2}
                        value={faqItem.answer}
                        onChange={(e) => updateFaq(fIdx, "answer", e.target.value)}
                        className="w-full p-2.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-lg text-[#172B4D]"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 8. SEO & PUBLISHING */}
          {(activeTab === "seo" || activeTab === "all") && (
            <div className="space-y-6">
              {/* SEO Settings */}
              <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
                <div className="border-b border-[#E5EAF1] pb-3">
                  <h2 className="text-sm font-bold text-[#082B50] font-display flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[10px] font-bold flex items-center justify-center">
                      9
                    </span>
                    <span>SEO & Metadata Settings</span>
                  </h2>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Google search snippets and indexing tags
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-[#172B4D]">Meta Title</label>
                      <span className="text-[10px] text-[#64748B]">{metaTitle.length}/60</span>
                    </div>
                    <input
                      type="text"
                      placeholder="Title for search engines..."
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#172B4D] mb-1">
                      Meta Keywords
                    </label>
                    <input
                      type="text"
                      placeholder="kashmir tour, srinagar package, dal lake"
                      value={metaKeywords}
                      onChange={(e) => setMetaKeywords(e.target.value)}
                      className="w-full h-11 px-3.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold text-[#172B4D]">Meta Description</label>
                      <span className="text-[10px] text-[#64748B]">{metaDescription.length}/160</span>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Brief description that appears in Google search results..."
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                      className="w-full p-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D]"
                    />
                  </div>
                </div>
              </div>

              {/* Publishing & Visibility Settings */}
              <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4">
                <div className="border-b border-[#E5EAF1] pb-3">
                  <h2 className="text-sm font-bold text-[#082B50] font-display flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#082B50] text-white text-[10px] font-bold flex items-center justify-center">
                      10
                    </span>
                    <span>Publishing & Visibility</span>
                  </h2>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Control package live visibility and featured placement
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#E5EAF1] bg-[#F8FAFC]">
                    <div>
                      <p className="text-xs font-bold text-[#172B4D]">Tour Status</p>
                      <p className="text-[11px] text-[#64748B]">Published or draft</p>
                    </div>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as TourStatus)}
                      className="h-9 px-3 text-xs bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D] font-bold cursor-pointer"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#E5EAF1] bg-[#F8FAFC]">
                    <div>
                      <p className="text-xs font-bold text-[#172B4D]">Mark as Featured</p>
                      <p className="text-[11px] text-[#64748B]">Show on homepage</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={featured}
                        onChange={(e) => setFeatured(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#F04B16]" />
                    </label>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#E5EAF1] bg-[#F8FAFC]">
                    <div>
                      <p className="text-xs font-bold text-[#172B4D]">Launch Priority</p>
                      <p className="text-[11px] text-[#64748B]">Order rank (1 to 100)</p>
                    </div>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      placeholder="e.g. 1"
                      value={launchPriority}
                      onChange={(e) => setLaunchPriority(e.target.value)}
                      className="h-9 w-20 px-2 text-xs bg-white border border-[#E5EAF1] rounded-lg text-[#172B4D] text-center font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* =================================================================
            RIGHT SECTION – PACKAGE MEDIA & PREVIEWS (lg:col-span-5 xl:col-span-4)
            - Sticky on desktop
            - Cover image upload & instant preview
            - Gallery images thumbnail grid with "+ Add More" button
            - Image count & removal before saving
            - Live Package Card summary preview
            ================================================================= */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6 self-start space-y-5">
          {/* Main Media Upload Card */}
          <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 shadow-xs space-y-5">
            {/* Header: Package Images */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF1] gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#082B50]" />
                <h3 className="font-extrabold text-sm sm:text-base text-[#082B50] font-display">
                  Package Images
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {isEdit && initialData?.id && (
                  <button
                    type="button"
                    onClick={() => setAiStudioModalOpen(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF4EE] hover:bg-[#fde6db] text-[#F04B16] border border-[#FDDCD0] text-[11px] font-bold cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Generate AI Images</span>
                  </button>
                )}
                <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  {coverImage ? 1 : 0} Cover • {galleryImages.length} Gallery
                </span>
              </div>
            </div>

            {/* 1. Main Cover Image */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#172B4D]">
                  Main Cover Image <span className="text-red-500">*</span>
                </label>
                {coverImage && (
                  <button
                    type="button"
                    onClick={() => setCoverImage("")}
                    className="text-[11px] font-semibold text-red-500 hover:text-red-700 cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              {coverImage ? (
                <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-[#E5EAF1] bg-slate-100 shadow-xs group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverImage}
                    alt="Cover Preview"
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                  <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#082B50]/90 text-white text-[10px] font-bold shadow-xs">
                    Cover Photo
                  </div>
                  <label className="absolute inset-0 bg-black/40 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Change Cover</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      disabled={uploadingCover}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <label className="w-full aspect-[16/10] rounded-xl border-2 border-dashed border-[#E5EAF1] hover:border-[#F04B16] bg-[#F8FAFC] hover:bg-orange-50/20 flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all group">
                  <div className="w-10 h-10 rounded-full bg-white shadow-xs border border-[#E5EAF1] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    {uploadingCover ? (
                      <Clock className="w-5 h-5 text-[#F04B16] animate-spin" />
                    ) : (
                      <Upload className="w-5 h-5 text-[#082B50]" />
                    )}
                  </div>
                  <span className="text-xs font-bold text-[#082B50]">
                    {uploadingCover ? "Uploading Cover..." : "Upload Main Cover Photo"}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5">
                    Click to browse or drop JPG, PNG, WEBP
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    disabled={uploadingCover}
                    className="hidden"
                  />
                </label>
              )}

              {/* Direct Cover URL input */}
              <input
                type="text"
                placeholder="Or paste direct image URL..."
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-mono"
              />
            </div>

            {/* 2. Package Gallery Images */}
            <div className="space-y-3 pt-3 border-t border-[#E5EAF1]">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-xs font-bold text-[#172B4D]">
                    Gallery Images ({galleryImages.length})
                  </label>
                  <p className="text-[10px] text-slate-400">
                    Thumbnails appear in tour lightboxes
                  </p>
                </div>
                {galleryImages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setGalleryImages([])}
                    className="text-[10px] font-semibold text-red-500 hover:underline cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Gallery Thumbnails Grid (Section 13 layout) */}
              <div className="grid grid-cols-3 gap-2.5">
                {galleryImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-xl border border-[#E5EAF1] overflow-hidden bg-slate-100 group shadow-2xs"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`Gallery ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryImages(galleryImages.filter((_, i) => i !== idx))
                        }
                        className="w-7 h-7 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center cursor-pointer shadow-xs"
                        title="Delete image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-black/60 text-white text-[9px] font-bold">
                      #{idx + 1}
                    </span>
                  </div>
                ))}

                {/* "+ Add More" Dropzone Button */}
                <label className="aspect-square rounded-xl border-2 border-dashed border-[#E5EAF1] hover:border-[#F04B16] bg-[#F8FAFC] hover:bg-orange-50/20 flex flex-col items-center justify-center p-2 text-center cursor-pointer transition-all group">
                  {uploadingGallery ? (
                    <Clock className="w-4 h-4 text-[#F04B16] animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 text-[#082B50] group-hover:scale-110 transition-transform" />
                  )}
                  <span className="text-[11px] font-bold text-[#082B50] mt-1">
                    {uploadingGallery ? "Uploading..." : "+ Add More"}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleGalleryUpload}
                    disabled={uploadingGallery}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Paste Gallery URL Directly */}
              <div className="flex gap-1.5 pt-1">
                <input
                  type="text"
                  placeholder="Or paste gallery image URL..."
                  value={manualGalleryUrl}
                  onChange={(e) => setManualGalleryUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddManualGalleryUrl();
                    }
                  }}
                  className="flex-1 h-9 px-3 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddManualGalleryUrl}
                  className="px-3 h-9 rounded-xl bg-[#082B50] text-white text-xs font-bold hover:bg-[#123F68] transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Real-time Live Public Card Preview */}
          <div className="bg-white rounded-2xl border border-[#E5EAF1] p-4 shadow-xs space-y-3">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Live Listing Preview
            </span>

            <div className="rounded-xl border border-[#E5EAF1] overflow-hidden bg-white shadow-2xs">
              <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                {coverImage ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={coverImage}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <Compass className="w-8 h-8 text-[#082B50]" />
                  </div>
                )}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#082B50]/85 text-white text-[10px] font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#F04B16]" />
                  <span>{days}D / {nights}N</span>
                </div>
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-white/95 text-[#082B50] text-[10px] font-bold border border-white/60">
                  {displayDestName}
                </div>
              </div>

              <div className="p-3 space-y-2">
                <h4 className="font-extrabold text-[#082B50] text-xs line-clamp-1">
                  {name || "Package Name Goes Here"}
                </h4>
                <div className="flex items-center gap-1 text-[10px] text-slate-500">
                  <MapPin className="w-3 h-3 text-[#F04B16] shrink-0" />
                  <span className="truncate">{route || displayDestName}</span>
                </div>

                <div className="flex items-center gap-1 text-[9px] text-slate-500 pt-1 border-t border-slate-100">
                  <span className="bg-[#F8FAFC] border border-[#E5EAF1] px-1.5 py-0.5 rounded">
                    Hotel
                  </span>
                  <span className="bg-[#F8FAFC] border border-[#E5EAF1] px-1.5 py-0.5 rounded">
                    Meals
                  </span>
                  <span className="bg-[#F8FAFC] border border-[#E5EAF1] px-1.5 py-0.5 rounded">
                    Transfer
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-1 border-t border-[#E5EAF1]">
                  <div>
                    <span className="text-[9px] text-slate-400 block leading-tight">Starting from</span>
                    <span className="text-xs font-black text-[#082B50]">
                      {price ? formatCurrency(Number(price)) : "₹0"}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#F04B16]">
                    View Details →
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          FIXED BOTTOM ACTION BAR
          =================================================================== */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5EAF1] p-3.5 sm:p-4 shadow-xl">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between px-4 sm:px-6">
          <Link
            href="/admin/tours"
            className="px-4 py-2 text-xs font-bold rounded-xl text-slate-500 hover:text-[#082B50] hover:bg-slate-100 transition-colors"
          >
            Cancel
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleSubmit("draft")}
              disabled={submitting}
              className="px-4 py-2.5 text-xs font-bold rounded-xl border border-[#E5EAF1] bg-white text-[#082B50] hover:bg-[#F8FAFC] transition-all cursor-pointer shadow-xs"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSubmit("published")}
              disabled={submitting}
              className="px-6 py-2.5 text-xs font-bold rounded-xl bg-[#F04B16] hover:bg-[#d94012] text-white shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              {submitting ? (
                <Clock className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              )}
              <span>{isEdit ? "Update & Save Package" : "Publish Tour Package"}</span>
            </button>
          </div>
        </div>
      </div>
      {/* AI Tour Image Studio Modal (Edit Mode) */}
      {aiStudioModalOpen && isEdit && initialData?.id && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
          onClick={() => setAiStudioModalOpen(false)}
        >
          <div
            className="w-full max-w-6xl my-4 bg-[#F5F8FC] rounded-2xl p-4 sm:p-5 shadow-2xl border border-[#E5EAF1]"
            onClick={(e) => e.stopPropagation()}
          >
            <AiTourImageStudio
              initialTourId={initialData.id}
              embeddedModal={true}
              onCloseModal={() => setAiStudioModalOpen(false)}
              onImagesApproved={({ cover_image, gallery_images }) => {
                if (cover_image) setCoverImage(cover_image);
                if (Array.isArray(gallery_images) && gallery_images.length > 0) {
                  setGalleryImages(gallery_images);
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
