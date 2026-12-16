"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Compass,
  MapPin,
  Navigation,
  Clock,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Search,
  Sparkles,
  X,
  SlidersHorizontal,
  LayoutGrid,
  List,
  BedDouble,
  Utensils,
  Car,
  Check,
  RotateCcw,
} from "lucide-react";
import TopBar from "@/components/shared/TopBar";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import RelatedArticles from "@/components/seo/RelatedArticles";
import { getRelatedGuidesForDestination } from "@/lib/seo/internalLinks";
import dynamic from "next/dynamic";
import FloatingContact from "@/components/shared/FloatingContact";
import MobileBottomBar from "@/components/shared/MobileBottomBar";
import { Tour } from "@/types/tour";
import { DestinationClusterGroup } from "@/types/cluster";
import { formatCurrency } from "@/lib/utils";
import { EnquiryPackageInfo } from "@/types/lead";
import {
  buildSearchCatalogIndex,
  isGenuinePublishedTour,
  matchesDestinationScope,
  matchesTourLocation,
  matchesTourQuery,
  resolveWholeDestinationKey,
} from "@/lib/tour-search";

const EnquiryModal = dynamic(() => import("@/components/shared/EnquiryModal"), {
  ssr: false,
});

type DestinationFilterKey = string;
type SortOption =
  | "popular"
  | "price-asc"
  | "price-desc"
  | "duration-asc"
  | "duration-desc"
  | "newest";

interface PackagesPageClientProps {
  clusterGroups?: DestinationClusterGroup[];
  faqSlot?: React.ReactNode;
}

function parseFiltersFromSearchParams(sp: {
  get: (name: string) => string | null;
}): {
  destination: DestinationFilterKey;
  location: string;
  category: string;
  query: string;
} {
  const catParam = (sp.get("category") || "").trim();
  const locParam = (sp.get("location") || sp.get("city") || "").trim();
  const explicitDest = (
    sp.get("destination") ||
    sp.get("state") ||
    sp.get("dest") ||
    ""
  ).trim();
  const rawSearch = (sp.get("search") || "").trim();

  if (explicitDest && rawSearch) {
    const resolvedDest =
      resolveWholeDestinationKey(explicitDest) || explicitDest.toLowerCase();
    return {
      destination: resolvedDest,
      location: locParam,
      category: catParam || "all",
      query: rawSearch,
    };
  }

  const combined = rawSearch || explicitDest;
  const wholeDest = resolveWholeDestinationKey(combined);

  return {
    destination: wholeDest || "all",
    location: locParam,
    category: catParam || "all",
    query: wholeDest ? "" : combined,
  };
}

function TourPackagesContent({
  clusterGroups = [],
}: PackagesPageClientProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialParsed = useMemo(
    () => parseFiltersFromSearchParams(searchParams),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const lastSyncedQsRef = useRef<string>(searchParams.toString());

  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [searchQuery, setSearchQuery] = useState(initialParsed.query);
  const [selectedDestination, setSelectedDestination] = useState<DestinationFilterKey>(
    initialParsed.destination
  );
  const [selectedLocation, setSelectedLocation] = useState<string>(
    initialParsed.location
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialParsed.category
  );
  const [selectedDurations, setSelectedDurations] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTourName, setSelectedTourName] = useState("");
  const [selectedPackageInfo, setSelectedPackageInfo] = useState<EnquiryPackageInfo | undefined>(undefined);

  // Fetch Tours on Mount
  const fetchTours = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Public GET /api/tours returns published packages
      const res = await fetch("/api/tours?limit=100");
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        setTours(json.data);
      } else {
        throw new Error(json.error || json.message || "Failed to load packages.");
      }
    } catch (err: unknown) {
      console.error("Error fetching packages:", err);
      setError(err instanceof Error ? err.message : "Failed to load tour packages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTours();
  }, [fetchTours]);

  // Sync Search / Destination / Location / Category param changes from URL (including Back/Forward navigation)
  useEffect(() => {
    const incomingQs = searchParams.toString();
    if (incomingQs === lastSyncedQsRef.current) return;
    lastSyncedQsRef.current = incomingQs;

    const parsed = parseFiltersFromSearchParams(searchParams);
    setSelectedDestination(parsed.destination);
    setSelectedLocation(parsed.location);
    setSelectedCategory(parsed.category);
    setSearchQuery(parsed.query);
  }, [searchParams]);

  // Keep URL query parameters synchronized when filters are updated interactively on /packages
  useEffect(() => {
    if (typeof window === "undefined") return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      // Remove legacy alias keys when writing normalized search/location/category params
      params.delete("state");
      params.delete("dest");
      params.delete("city");

      const trimmedQuery = searchQuery.trim();
      if (selectedDestination !== "all" && trimmedQuery) {
        params.set("destination", selectedDestination);
        params.set("search", trimmedQuery);
      } else if (selectedDestination !== "all") {
        params.delete("destination");
        params.set("search", selectedDestination);
      } else if (trimmedQuery) {
        params.delete("destination");
        params.set("search", trimmedQuery);
      } else {
        params.delete("destination");
        params.delete("search");
      }

      const trimmedLoc = selectedLocation.trim();
      if (trimmedLoc) {
        params.set("location", trimmedLoc);
      } else {
        params.delete("location");
      }

      if (selectedCategory !== "all" && selectedCategory.trim()) {
        params.set("category", selectedCategory.trim());
      } else {
        params.delete("category");
      }

      const nextQs = params.toString();
      if (nextQs !== lastSyncedQsRef.current) {
        lastSyncedQsRef.current = nextQs;
        const nextUrl = nextQs ? `${pathname}?${nextQs}` : pathname;
        window.history.replaceState(null, "", nextUrl);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [
    pathname,
    selectedDestination,
    selectedLocation,
    selectedCategory,
    searchQuery,
  ]);

  // Destination Match Helpers
  const isKashmir = useCallback((t: Tour) => {
    const d = (t.destination?.name || "").toLowerCase();
    const s = (t.state || "").toLowerCase();
    const n = t.name.toLowerCase();
    return (
      d.includes("kashmir") ||
      s.includes("kashmir") ||
      n.includes("kashmir") ||
      n.includes("srinagar") ||
      n.includes("gulmarg") ||
      n.includes("pahalgam")
    );
  }, []);

  const isOdisha = useCallback((t: Tour) => {
    const d = (t.destination?.name || "").toLowerCase();
    const s = (t.state || "").toLowerCase();
    const n = t.name.toLowerCase();
    return (
      d.includes("odisha") ||
      d.includes("odissa") ||
      d.includes("orissa") ||
      s.includes("odisha") ||
      s.includes("odissa") ||
      s.includes("orissa") ||
      n.includes("odisha") ||
      n.includes("odissa") ||
      n.includes("puri") ||
      n.includes("konark") ||
      n.includes("bhubaneswar") ||
      n.includes("chilika")
    );
  }, []);

  const isRajasthan = useCallback((t: Tour) => {
    const d = (t.destination?.name || "").toLowerCase();
    const s = (t.state || "").toLowerCase();
    const n = t.name.toLowerCase();
    return (
      d.includes("rajasthan") ||
      s.includes("rajasthan") ||
      n.includes("rajasthan") ||
      n.includes("jaipur") ||
      n.includes("udaipur") ||
      n.includes("jodhpur") ||
      n.includes("jaisalmer") ||
      n.includes("pushkar")
    );
  }, []);

  // Published tours list (strictly published & excluding test records)
  const publishedTours = useMemo(() => {
    return tours.filter(isGenuinePublishedTour);
  }, [tours]);

  // Dynamic cities catalog extracted strictly from published tours
  const availableCities = useMemo(() => {
    const catalog = buildSearchCatalogIndex(publishedTours);
    if (selectedDestination === "all") return catalog.cities;
    return catalog.cities.filter((c) =>
      matchesDestinationScope(c.state, selectedDestination)
    );
  }, [publishedTours, selectedDestination]);

  // Additional published states beyond Kashmir / Odisha / Rajasthan
  const extraPublishedDestinations = useMemo(() => {
    const counts = new Map<string, { label: string; key: string; count: number }>();
    for (const t of publishedTours) {
      if (isKashmir(t) || isOdisha(t) || isRajasthan(t)) continue;
      const label = (t.destination?.name || t.state || "").trim();
      if (!label) continue;
      const key = label.toLowerCase();
      const existing = counts.get(key);
      if (existing) existing.count += 1;
      else counts.set(key, { label, key, count: 1 });
    }
    return Array.from(counts.values());
  }, [publishedTours, isKashmir, isOdisha, isRajasthan]);

  // Destination counts based on actual published records
  const allCount = publishedTours.length;
  const kashmirCount = useMemo(() => publishedTours.filter(isKashmir).length, [publishedTours, isKashmir]);
  const odishaCount = useMemo(() => publishedTours.filter(isOdisha).length, [publishedTours, isOdisha]);
  const rajasthanCount = useMemo(() => publishedTours.filter(isRajasthan).length, [publishedTours, isRajasthan]);

  // Dynamic price bounds based on loaded tours
  const priceBounds = useMemo(() => {
    if (publishedTours.length === 0) return { min: 5000, max: 50000 };
    const prices = publishedTours.map((t) => t.discounted_price || t.price || 0).filter((p) => p > 0);
    if (prices.length === 0) return { min: 5000, max: 50000 };
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return { min, max: Math.max(max, min + 1000) };
  }, [publishedTours]);

  const currentMaxPrice = maxPrice !== null ? maxPrice : priceBounds.max;

  // Duration Filter Options with live counts
  const durationOptions = useMemo(() => {
    const count1_3 = publishedTours.filter((t) => t.days <= 3).length;
    const count4_6 = publishedTours.filter((t) => t.days >= 4 && t.days <= 6).length;
    const count7_10 = publishedTours.filter((t) => t.days >= 7 && t.days <= 10).length;
    const count10Plus = publishedTours.filter((t) => t.days > 10).length;

    return [
      { id: "1-3", label: "1 - 3 Days", count: count1_3 },
      { id: "4-6", label: "4 - 6 Days", count: count4_6 },
      { id: "7-10", label: "7 - 10 Days", count: count7_10 },
      { id: "10+", label: "10+ Days", count: count10Plus },
    ];
  }, [publishedTours]);

  const toggleDuration = (id: string) => {
    setSelectedDurations((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  // Check if any filters are actively applied
  const hasActiveFilters = useMemo(() => {
    return (
      selectedDestination !== "all" ||
      selectedLocation.trim().length > 0 ||
      selectedCategory !== "all" ||
      selectedDurations.length > 0 ||
      (maxPrice !== null && maxPrice < priceBounds.max) ||
      searchQuery.trim().length > 0
    );
  }, [
    selectedDestination,
    selectedLocation,
    selectedCategory,
    selectedDurations,
    maxPrice,
    priceBounds.max,
    searchQuery,
  ]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedDestination !== "all") count += 1;
    if (selectedLocation.trim().length > 0) count += 1;
    if (selectedCategory !== "all") count += 1;
    if (selectedDurations.length > 0) count += selectedDurations.length;
    if (maxPrice !== null && maxPrice < priceBounds.max) count += 1;
    if (searchQuery.trim().length > 0) count += 1;
    return count;
  }, [
    selectedDestination,
    selectedLocation,
    selectedCategory,
    selectedDurations,
    maxPrice,
    priceBounds.max,
    searchQuery,
  ]);

  const handleResetFilters = () => {
    setSelectedDestination("all");
    setSelectedLocation("");
    setSelectedCategory("all");
    setSelectedDurations([]);
    setMaxPrice(null);
    setSearchQuery("");
  };

  const heroConfig = useMemo(() => {
    if (selectedDestination === "odisha") {
      return {
        locationKey: "odisha",
        tag: "SOUL OF ODISHA · TEMPLE ARCHITECTURE, ART & NATURE",
        title: "Discover the Soul of Odisha",
        highlight: "Tour Packages",
        description:
          "Discover ancient Kalinga temple architecture, Konark Sun Temple, Raghurajpur artisan villages, Sambalpuri Ikat handlooms, Chilika wetland birds, and pristine golden beaches.",
        image: "/images/packages/packages-hero-odisha.webp",
        alt: "Realistic panoramic view of Odisha Konark Sun Temple and Heritage",
        breadcrumb: "Odisha",
        badgeStyle: "bg-amber-500/20 text-amber-200 border-amber-400/30",
      };
    }

    if (selectedDestination === "kashmir") {
      return {
        locationKey: "kashmir",
        tag: "PARADISE ON EARTH · SNOW-CAPPED PEAKS, SERENE LAKES & VALLEYS",
        title: "Discover the Paradise on Earth",
        highlight: "Kashmir Tour Packages",
        description:
          "Experience the timeless beauty of Kashmir, where nature paints its finest picture with Dal Lake shikaras, Gulmarg Gondola rides, and Pahalgam valleys.",
        image: "/images/packages/packages-hero-kashmir.webp",
        alt: "Discover the Paradise on Earth - Jammu & Kashmir Tour Packages",
        breadcrumb: "Kashmir",
        badgeStyle: "bg-sky-500/20 text-sky-200 border-sky-400/30",
      };
    }

    if (selectedDestination === "rajasthan") {
      return {
        locationKey: "rajasthan",
        tag: "LAND OF KINGS · HERITAGE, CULTURE & DESERT ADVENTURES",
        title: "Experience the Royal Rajasthan",
        highlight: "Tour Packages",
        description:
          "Explore the Land of Kings, where history meets unforgettable experiences with majestic palace forts, Thar desert safaris, and vibrant royal culture.",
        image: "/images/packages/packages-hero-rajasthan.webp",
        alt: "Experience the Royal Rajasthan - Tour Trip Holidays",
        breadcrumb: "Rajasthan",
        badgeStyle: "bg-amber-500/20 text-amber-200 border-amber-400/30",
      };
    }

    // Default Full-width Hero for "All Destinations"
    return {
      locationKey: "india",
      tag: "HANDCRAFTED DOMESTIC HOLIDAYS · 28 STATES OF INDIA",
      title: "Explore Our Tour Packages",
      highlight: "Incredible India",
      description:
        "Discover hand-crafted holiday packages across Incredible India. Verified hotels, private transfers, expert local guides, and guaranteed best prices.",
      image: "/images/hero/package-hero-section.png",
      alt: "Explore Our Tour Packages - Tour Trip Holidays",
      breadcrumb: null,
      badgeStyle: "bg-white/10 text-slate-200 border-white/15",
    };
  }, [selectedDestination]);

  // Base tours matching destination, location, duration, price, and search (before category filter)
  const baseFilteredTours = useMemo(() => {
    return publishedTours
      .filter((tour) => {
        if (selectedDestination === "kashmir" && !isKashmir(tour)) return false;
        if (selectedDestination === "odisha" && !isOdisha(tour)) return false;
        if (selectedDestination === "rajasthan" && !isRajasthan(tour)) return false;
        if (
          selectedDestination !== "all" &&
          selectedDestination !== "kashmir" &&
          selectedDestination !== "odisha" &&
          selectedDestination !== "rajasthan"
        ) {
          const tourRegion = (
            tour.destination?.name ||
            tour.state ||
            ""
          ).toLowerCase();
          if (!tourRegion.includes(selectedDestination.toLowerCase())) {
            return false;
          }
        }

        if (selectedLocation.trim()) {
          if (!matchesTourLocation(tour, selectedLocation)) return false;
        }

        if (selectedDurations.length > 0) {
          const days = tour.days;
          const matchDuration = selectedDurations.some((d) => {
            if (d === "1-3") return days <= 3;
            if (d === "4-6") return days >= 4 && days <= 6;
            if (d === "7-10") return days >= 7 && days <= 10;
            if (d === "10+") return days > 10;
            return false;
          });
          if (!matchDuration) return false;
        }

        if (maxPrice !== null) {
          const price = tour.discounted_price || tour.price || 0;
          if (price > maxPrice) return false;
        }

        if (searchQuery.trim()) {
          if (!matchesTourQuery(tour, searchQuery)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = a.discounted_price || a.price || 0;
        const priceB = b.discounted_price || b.price || 0;

        if (sortBy === "price-asc") return priceA - priceB;
        if (sortBy === "price-desc") return priceB - priceA;
        if (sortBy === "duration-asc") return a.days - b.days;
        if (sortBy === "duration-desc") return b.days - a.days;
        if (sortBy === "newest") {
          return new Date(b.created_at || "").getTime() - new Date(a.created_at || "").getTime();
        }
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return new Date(b.created_at || "").getTime() - new Date(a.created_at || "").getTime();
      });
  }, [
    publishedTours,
    selectedDestination,
    selectedLocation,
    selectedDurations,
    maxPrice,
    searchQuery,
    sortBy,
    isKashmir,
    isOdisha,
    isRajasthan,
  ]);

  // Dynamic Categories extracted strictly from matching published packages
  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of baseFilteredTours) {
      const cat = (t.category || "").trim();
      if (!cat) continue;
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [baseFilteredTours]);

  // Main Filtered & Sorted Tours (with Category Filter)
  const filteredTours = useMemo(() => {
    if (selectedCategory === "all") return baseFilteredTours;
    const target = selectedCategory.toLowerCase().replace(/-/g, " ");
    return baseFilteredTours.filter((t) => {
      const cat = (t.category || "").toLowerCase();
      return cat === selectedCategory.toLowerCase() || cat.replace(/-/g, " ") === target;
    });
  }, [baseFilteredTours, selectedCategory]);

  // Category-Wise Grouped Sections (only categories with matching published packages)
  const categorySections = useMemo(() => {
    const groupsMap = new Map<string, Tour[]>();
    for (const tour of filteredTours) {
      const cat = (tour.category || "Curated Tours").trim();
      const existing = groupsMap.get(cat);
      if (existing) existing.push(tour);
      else groupsMap.set(cat, [tour]);
    }
    return Array.from(groupsMap.entries()).map(([category, items]) => ({
      category,
      tours: items,
    }));
  }, [filteredTours]);

  // Filter clusterGroups to active destination when a destination filter is selected
  const visibleClusterGroups = useMemo(() => {
    if (!clusterGroups || clusterGroups.length === 0) return [];
    if (selectedDestination === "all") return clusterGroups;
    return clusterGroups.filter(
      (g) => g.destinationSlug.toLowerCase() === selectedDestination.toLowerCase()
    );
  }, [clusterGroups, selectedDestination]);

  const handleOpenEnquiry = (tourName: string, ctaSource: string = "Tour Listing Page") => {
    setSelectedTourName(tourName);
    const matchedTour = tours.find((t) => t.name === tourName);
    if (matchedTour) {
      setSelectedPackageInfo({
        tourId: matchedTour.id,
        tourName: matchedTour.name,
        tourSlug: matchedTour.slug,
        destinationId: matchedTour.destination_id || null,
        destinationName: matchedTour.destination?.name || matchedTour.state || "India",
        packagePrice: matchedTour.discounted_price || matchedTour.price || null,
        packageImage: matchedTour.cover_image || null,
        packageUrl:
          typeof window !== "undefined"
            ? `${window.location.origin}/tours/${matchedTour.slug}`
            : `https://tourtripholidays.com/tours/${matchedTour.slug}`,
        sourcePage: "/packages",
        sourceCta: ctaSource,
      });
    } else {
      setSelectedPackageInfo(undefined);
    }
    setModalOpen(true);
  };

  // Render Left Filter Sidebar Component (Reused on desktop and inside mobile drawer)
  const renderFilterSidebar = () => (
    <div className="bg-white rounded-2xl border border-[#E5EAF1] p-5 shadow-xs space-y-6">
      {/* Header: Filters title + Reset button */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E5EAF1]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#082B50]" />
          <h3 className="font-extrabold text-base text-[#082B50] font-display">Filters</h3>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#F15A24] hover:text-[#d94815] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      {/* 1. Destination / Category (Strictly Kashmir, Odisha, Rajasthan + All) */}
      <div>
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#082B50] mb-3 flex items-center justify-between">
          <span>Destination</span>
          <span className="text-[10px] font-semibold text-slate-400">Published Only</span>
        </h4>
        <div className="space-y-1.5">
          {/* All Destinations */}
          <button
            type="button"
            onClick={() => {
              setSelectedDestination("all");
              if (mobileFilterOpen) setMobileFilterOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${selectedDestination === "all"
              ? "bg-[#082B50] text-white shadow-xs"
              : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082B50]"
              }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${selectedDestination === "all" ? "bg-[#F15A24]" : "bg-slate-300"
                  }`}
              />
              <span>All Destinations</span>
            </div>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${selectedDestination === "all"
                ? "bg-white/20 text-white"
                : "bg-slate-100 text-slate-600"
                }`}
            >
              {allCount}
            </span>
          </button>

          {/* Kashmir */}
          {kashmirCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedDestination("kashmir");
                if (mobileFilterOpen) setMobileFilterOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${selectedDestination === "kashmir"
                ? "bg-[#082B50] text-white shadow-xs"
                : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082B50]"
                }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${selectedDestination === "kashmir" ? "bg-[#F15A24]" : "bg-slate-300"
                    }`}
                />
                <span>Kashmir</span>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${selectedDestination === "kashmir"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
                  }`}
              >
                {kashmirCount}
              </span>
            </button>
          )}

          {/* Odisha */}
          {odishaCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedDestination("odisha");
                if (mobileFilterOpen) setMobileFilterOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${selectedDestination === "odisha"
                ? "bg-[#082B50] text-white shadow-xs"
                : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082B50]"
                }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${selectedDestination === "odisha" ? "bg-[#F15A24]" : "bg-slate-300"
                    }`}
                />
                <span>Odisha</span>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${selectedDestination === "odisha"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
                  }`}
              >
                {odishaCount}
              </span>
            </button>
          )}

          {/* Rajasthan */}
          {rajasthanCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedDestination("rajasthan");
                if (mobileFilterOpen) setMobileFilterOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${selectedDestination === "rajasthan"
                ? "bg-[#082B50] text-white shadow-xs"
                : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082B50]"
                }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${selectedDestination === "rajasthan" ? "bg-[#F15A24]" : "bg-slate-300"
                    }`}
                />
                <span>Rajasthan</span>
              </div>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${selectedDestination === "rajasthan"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
                  }`}
              >
                {rajasthanCount}
              </span>
            </button>
          )}

          {/* Additional Published Destinations from DB */}
          {extraPublishedDestinations.map((dest) => {
            const isSelected =
              selectedDestination.toLowerCase() === dest.key;
            return (
              <button
                key={dest.key}
                type="button"
                onClick={() => {
                  setSelectedDestination(dest.key);
                  if (mobileFilterOpen) setMobileFilterOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#082B50] text-white shadow-xs"
                    : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082B50]"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isSelected ? "bg-[#F15A24]" : "bg-slate-300"
                    }`}
                  />
                  <span className="truncate">{dest.label}</span>
                </div>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {dest.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1A. Travel Location (City) Filter */}
      {availableCities.length > 0 && (
        <div className="pt-4 border-t border-[#E5EAF1]">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#082B50] mb-3 flex items-center justify-between">
            <span>Travel Location</span>
            {selectedLocation && (
              <button
                type="button"
                onClick={() => setSelectedLocation("")}
                className="text-[11px] font-bold text-[#F15A24] hover:underline cursor-pointer normal-case tracking-normal"
              >
                Clear
              </button>
            )}
          </h4>
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
            {availableCities.slice(0, 14).map((city) => {
              const isSelected =
                selectedLocation.trim().toLowerCase() ===
                city.name.toLowerCase();
              return (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => {
                    setSelectedLocation(isSelected ? "" : city.name);
                    if (mobileFilterOpen) setMobileFilterOpen(false);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#082B50] text-white border-[#082B50] shadow-xs"
                      : "bg-[#F8FAFC] text-slate-700 border-[#E5EAF1] hover:border-[#F15A24]/60 hover:text-[#082B50]"
                  }`}
                >
                  <Navigation
                    className={`w-3 h-3 shrink-0 ${
                      isSelected ? "text-[#F15A24]" : "text-slate-400"
                    }`}
                  />
                  <span>{city.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 1B. Package Category Filter */}
      {availableCategories.length > 0 && (
        <div className="pt-4 border-t border-[#E5EAF1]">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#082B50] mb-3">
            Package Category
          </h4>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                if (mobileFilterOpen) setMobileFilterOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${selectedCategory === "all"
                ? "bg-[#082B50] text-white shadow-xs"
                : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082B50]"
                }`}
            >
              <span>All Categories</span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${selectedCategory === "all"
                  ? "bg-white/20 text-white"
                  : "bg-slate-100 text-slate-600"
                  }`}
              >
                {baseFilteredTours.length}
              </span>
            </button>
            {availableCategories.map((cat) => {
              const isSelected =
                selectedCategory.toLowerCase() === cat.name.toLowerCase();
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    if (mobileFilterOpen) setMobileFilterOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${isSelected
                    ? "bg-[#082B50] text-white shadow-xs"
                    : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082B50]"
                    }`}
                >
                  <span className="truncate pr-2">{cat.name}</span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-bold shrink-0 ${isSelected
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                      }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Duration Filter */}
      <div className="pt-4 border-t border-[#E5EAF1]">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#082B50] mb-3">
          Duration
        </h4>
        <div className="space-y-2.5">
          {durationOptions.map((opt) => (
            <label
              key={opt.id}
              className="flex items-center justify-between text-xs font-medium text-slate-700 hover:text-[#082B50] cursor-pointer select-none"
            >
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedDurations.includes(opt.id)}
                  onChange={() => toggleDuration(opt.id)}
                  className="w-4 h-4 rounded-sm border-[#E5EAF1] text-[#F15A24] focus:ring-[#F15A24]/20 cursor-pointer accent-[#F15A24]"
                />
                <span>{opt.label}</span>
              </div>
              <span className="text-[11px] text-slate-400 font-semibold">({opt.count})</span>
            </label>
          ))}
        </div>
      </div>

      {/* 3. Price Range Filter */}
      <div className="pt-4 border-t border-[#E5EAF1]">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#082B50]">
            Price Range
          </h4>
          <span className="text-xs font-black text-[#F15A24]">
            Up to {formatCurrency(currentMaxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          step={500}
          value={currentMaxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#F15A24] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-slate-400 font-semibold mt-1">
          <span>{formatCurrency(priceBounds.min)}</span>
          <span>{formatCurrency(priceBounds.max)}</span>
        </div>
      </div>
    </div>
  );

  // Render Package Card (Grid View & List View compatible)
  const renderTourCard = (tour: Tour) => {
    const hasPrice = typeof tour.price === "number" && tour.price > 0;
    const displayPrice = tour.discounted_price || tour.price || 0;
    const originalPrice = tour.price || 0;
    const hasDiscount =
      tour.discounted_price &&
      tour.discounted_price > 0 &&
      tour.discounted_price < originalPrice;
    const destName = tour.destination?.name || tour.state || "Incredible India";

    if (viewMode === "list") {
      return (
        <article
          key={tour.id}
          className="relative bg-white rounded-2xl border border-[#E5EAF1] hover:border-[#082B50]/30 shadow-xs hover:shadow-xl hover:-translate-y-1 active:scale-[0.99] transition-all duration-300 flex flex-col md:flex-row overflow-hidden group cursor-pointer"
        >
          <div className="relative aspect-[16/10] md:w-80 md:aspect-auto shrink-0 bg-slate-100 overflow-hidden">
            {tour.cover_image ? (
              <Image
                src={tour.cover_image}
                alt={tour.name}
                fill
                sizes="(max-width: 600px) 100vw, 320px"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                unoptimized={tour.cover_image.startsWith("http") && !tour.cover_image.includes("supabase.co") && !tour.cover_image.includes("unsplash.com")}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                <Compass className="w-10 h-10 text-[#082B50]" />
              </div>
            )}
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#082B50]/85 backdrop-blur-md text-white text-[11px] font-bold tracking-wide flex items-center gap-1 shadow-xs">
              <Clock className="w-3 h-3 text-[#F15A24]" />
              <span>{tour.days}D / {tour.nights}N</span>
            </div>
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#082B50] text-[11px] font-bold tracking-wide flex items-center gap-1 shadow-xs border border-white/60">
              <MapPin className="w-3 h-3 text-[#F15A24] shrink-0" />
              <span className="truncate max-w-[120px]">{destName}</span>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
            <div>
              <h2 className="font-extrabold text-[#082B50] text-base sm:text-lg group-hover:text-[#F15A24] transition-colors leading-snug">
                {tour.name}
              </h2>
              <p className="text-xs text-slate-500 line-clamp-1 mt-1 font-medium flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{tour.route || tour.short_description || `${tour.days} Days Handcrafted Tour Package`}</span>
              </p>

              {/* Amenity / Feature Badges */}
              <div className="flex items-center gap-2 mt-3 text-[11px] text-slate-600 font-medium">
                <span className="inline-flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E5EAF1]">
                  <BedDouble className="w-3.5 h-3.5 text-[#082B50]" />
                  <span>Hotel Stay</span>
                </span>
                <span className="inline-flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E5EAF1]">
                  <Utensils className="w-3.5 h-3.5 text-[#F15A24]" />
                  <span>Meals</span>
                </span>
                <span className="inline-flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#E5EAF1]">
                  <Car className="w-3.5 h-3.5 text-[#082B50]" />
                  <span>Private Cab</span>
                </span>
              </div>
            </div>

            {/* Price & Action */}
            <div className="pt-3 border-t border-[#E5EAF1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                {hasPrice ? (
                  <div>
                    <span className="text-[11px] text-slate-400 font-medium block">Starting from</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-black text-[#082B50]">
                        {formatCurrency(displayPrice)}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs text-slate-400 line-through">
                          {formatCurrency(originalPrice)}
                        </span>
                      )}
                      <span className="text-xs text-slate-500 font-medium">/ person</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs font-semibold text-[#082B50]">
                    <span>Customized Itinerary</span>
                    <span className="block text-[10px] text-emerald-600 font-medium">Best Price Guaranteed</span>
                  </div>
                )}
              </div>

              <Link
                href={`/tours/${tour.slug}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#082B50] group-hover:bg-[#F15A24] hover:bg-[#F15A24] text-white text-xs sm:text-sm font-bold transition-all shadow-xs group/btn cursor-pointer min-h-[44px] after:absolute after:inset-0"
              >
                <span>View Details</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </article>
      );
    }

    // Default Grid View (Reference Image Section 02 Card Layout)
    return (
      <article
        key={tour.id}
        className="relative bg-white rounded-2xl border border-[#E5EAF1] hover:border-[#082B50]/30 shadow-xs hover:shadow-xl hover:-translate-y-1.5 active:scale-[0.99] transition-all duration-300 flex flex-col overflow-hidden group h-full cursor-pointer"
      >
        {/* Card Cover Image with Metadata Badges */}
        <div className="relative aspect-[16/10] w-full overflow-hidden flex-shrink-0 bg-slate-100 rounded-t-2xl">
          {tour.cover_image ? (
            <Image
              src={tour.cover_image}
              alt={tour.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              unoptimized={tour.cover_image.startsWith("http") && !tour.cover_image.includes("supabase.co") && !tour.cover_image.includes("unsplash.com")}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#082B50]/5 via-orange-500/5 to-slate-100 p-3 text-center">
              <Compass className="w-8 h-8 text-[#082B50] mb-1" />
              <span className="text-xs font-bold text-[#082B50] line-clamp-1">{tour.name}</span>
            </div>
          )}

          {/* Top Left: Duration Badge */}
          <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-1 rounded-full bg-[#082B50]/85 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-bold tracking-wide flex items-center gap-1 shadow-xs">
            <Clock className="w-3 h-3 text-[#F15A24]" />
            <span>{tour.days}D / {tour.nights}N</span>
          </div>

          {/* Top Right: Destination Badge */}
          <div className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 px-2 sm:px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#082B50] text-[10px] sm:text-[11px] font-bold tracking-wide flex items-center gap-1 shadow-xs border border-white/60">
            <MapPin className="w-3 h-3 text-[#F15A24] shrink-0" />
            <span className="truncate max-w-[110px] sm:max-w-[130px]">{destName}</span>
          </div>
        </div>

        {/* Card Details & Features */}
        <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-[#082B50] text-sm sm:text-base group-hover:text-[#F15A24] transition-colors line-clamp-2 leading-snug min-h-[38px] sm:min-h-[44px]">
              {tour.name}
            </h2>

            {/* Travel Route / Subtitle snippet */}
            <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1 mt-1 font-medium flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{tour.route || tour.short_description || `${tour.days} Days Handcrafted Tour Package`}</span>
            </p>

            {/* Feature Icons Row (Hotel, Meals, Transfer) matching UI Kit Section 02 */}
            <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-slate-100 text-[10px] sm:text-[11px] text-slate-600 font-medium flex-wrap">
              <span className="inline-flex items-center gap-1 bg-[#F8FAFC] px-2 py-0.5 rounded-md border border-[#E5EAF1]">
                <BedDouble className="w-3 h-3 text-[#082B50]" />
                <span>Hotel</span>
              </span>
              <span className="inline-flex items-center gap-1 bg-[#F8FAFC] px-2 py-0.5 rounded-md border border-[#E5EAF1]">
                <Utensils className="w-3 h-3 text-[#F15A24]" />
                <span>Meals</span>
              </span>
              <span className="inline-flex items-center gap-1 bg-[#F8FAFC] px-2 py-0.5 rounded-md border border-[#E5EAF1]">
                <Car className="w-3 h-3 text-[#082B50]" />
                <span>Transfer</span>
              </span>
            </div>
          </div>

          {/* Price & Action Row */}
          <div className="pt-3 border-t border-[#E5EAF1] space-y-2.5">
            <div className="flex items-baseline justify-between">
              {hasPrice ? (
                <div>
                  <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium block">Starting from</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm sm:text-base font-black text-[#082B50]">
                      {formatCurrency(displayPrice)}
                    </span>
                    {hasDiscount && (
                      <span className="text-[10px] sm:text-xs text-slate-400 line-through ml-1">
                        {formatCurrency(originalPrice)}
                      </span>
                    )}
                    <span className="text-[10px] sm:text-xs text-slate-500 font-medium">/ person</span>
                  </div>
                </div>
              ) : (
                <div className="text-[11px] sm:text-xs font-semibold text-[#082B50]">
                  <span>Customized Itinerary</span>
                  <span className="block text-[10px] text-emerald-600 font-medium">Best Price Guaranteed</span>
                </div>
              )}
            </div>

            <Link
              href={`/tours/${tour.slug}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#082B50] group-hover:bg-[#F15A24] hover:bg-[#F15A24] text-white text-xs sm:text-sm font-bold transition-all shadow-xs group/btn cursor-pointer w-full text-center min-h-[44px] active:scale-[0.98] after:absolute after:inset-0"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </article>
    );
  };

  return (
    <>
      {/* ===================================================================
          1. FULL-WIDTH HERO SECTION
          - Dynamic: displays state-specific HD scenic photography when filtered
          - Displays panoramic India travel photography when viewing all destinations
          =================================================================== */}
      <section className="relative w-full overflow-hidden bg-[#082B50] text-white">
        <div className="relative w-full min-h-[240px] sm:h-[300px] md:h-[350px] lg:h-[400px] xl:h-[440px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0 select-none overflow-hidden">
            <Image
              key={heroConfig.image}
              src={heroConfig.image}
              alt={heroConfig.alt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-center w-full h-full transition-all duration-700 ease-in-out"
            />
            {!heroConfig.breadcrumb && (
              <div className="absolute inset-0 bg-gradient-to-b from-[#082B50]/55 via-[#082B50]/40 to-[#082B50]/65" />
            )}
          </div>

          <div className={heroConfig.breadcrumb ? "sr-only" : "relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-10 flex flex-col justify-center items-center text-center"}>
            {/* Breadcrumb pill */}
            <div className="hidden sm:flex items-center justify-center gap-2 mb-3">
              <nav
                aria-label="Breadcrumb"
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#082B50]/65 backdrop-blur-md border border-white/25 text-xs text-white shadow-sm"
              >
                <Link href="/" className="hover:text-[#F15A24] transition-colors font-medium">
                  Home
                </Link>
                <span className="text-white/70 text-xs">/</span>
                {heroConfig.breadcrumb ? (
                  <>
                    <Link href="/packages" className="hover:text-[#F15A24] transition-colors font-medium">
                      Tour Packages
                    </Link>
                    <span className="text-white/70 text-xs">/</span>
                    <span className="text-[#F15A24] font-semibold">{heroConfig.breadcrumb}</span>
                  </>
                ) : (
                  <span className="text-[#F15A24] font-semibold">Tour Packages</span>
                )}
              </nav>
            </div>

            {/* Tag Badge */}
            <div className="inline-flex items-center px-3.5 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-3 bg-[#082B50]/65 text-white border border-white/25 backdrop-blur-md shadow-sm">
              <span>{heroConfig.tag}</span>
            </div>

            {/* Headline */}
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black font-display tracking-tight text-white leading-[1.15] max-w-4xl drop-shadow-[0_3px_12px_rgba(0,0,0,0.7)]">
              {heroConfig.title}{" "}
              <span className="text-[#F15A24] block sm:inline drop-shadow-[0_3px_12px_rgba(0,0,0,0.75)]">
                {heroConfig.highlight}
              </span>
            </h1>

            {/* Sub-headline */}
            <p className="text-xs sm:text-sm md:text-base text-white mt-2.5 max-w-3xl leading-relaxed font-medium drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              {heroConfig.description}
            </p>
          </div>
        </div>
      </section>

      {/* ===================================================================
          2. MAIN CONTENT AREA (Section 02 Reference Layout)
          - Left: Clean Filter Sidebar
          - Right: Controls Header Toolbar + 4-Column Responsive Card Grid
          =================================================================== */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col lg:flex-row gap-7 items-start">
          {/* ---------------- LEFT SIDEBAR (Desktop) ---------------- */}
          <aside className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-20">
            {renderFilterSidebar()}
          </aside>

          {/* ---------------- RIGHT PACKAGE LISTING AREA ---------------- */}
          <main className="flex-1 min-w-0 w-full">
            {/* Header Controls Toolbar (Search, Sort, View Toggle, Result Count) */}
            <div className="bg-white rounded-2xl border border-[#E5EAF1] p-3.5 sm:p-4 shadow-xs mb-6">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search input */}
                <div className="relative flex-1 max-w-md">
                  <label htmlFor="packages-keyword-search" className="sr-only">
                    Search tour packages and destinations
                  </label>
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="packages-keyword-search"
                    name="packages-search"
                    type="text"
                    placeholder="Search packages, destinations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-9 py-2.5 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] placeholder-slate-400 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-[#082B50]/20 focus:border-[#082B50] font-medium transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search query"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Right controls */}
                <div className="flex items-center justify-between md:justify-end gap-2.5 flex-wrap">
                  {/* Mobile Filter Button */}
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#082B50] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="w-4 h-4 rounded-full bg-[#F15A24] text-white text-[10px] flex items-center justify-center font-bold">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>

                  {/* Matching Package Count */}
                  <span className="text-xs text-slate-500 font-semibold hidden sm:inline">
                    Showing <strong className="text-[#082B50]">{filteredTours.length}</strong>{" "}
                    {filteredTours.length === 1 ? "package" : "packages"}
                  </span>

                  {/* Sort Dropdown */}
                  <div className="relative">
                    <label htmlFor="packages-sort-by" className="sr-only">
                      Sort tour packages
                    </label>
                    <select
                      id="packages-sort-by"
                      name="sortBy"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="pl-3 pr-8 py-2 text-xs bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl text-[#172B4D] font-bold focus:outline-hidden focus:bg-white focus:border-[#082B50] cursor-pointer"
                    >
                      <option value="popular">Sort: Popular</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="duration-asc">Duration: Short to Long</option>
                      <option value="duration-desc">Duration: Long to Short</option>
                      <option value="newest">Sort: Newest</option>
                    </select>
                  </div>

                  {/* View Mode Switcher (Grid / List) */}
                  <div className="hidden sm:flex items-center bg-[#F8FAFC] border border-[#E5EAF1] rounded-xl p-1 gap-1">
                    <button
                      type="button"
                      onClick={() => setViewMode("grid")}
                      aria-label="Grid View"
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === "grid"
                        ? "bg-white text-[#082B50] shadow-xs"
                        : "text-slate-400 hover:text-slate-600"
                        }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      aria-label="List View"
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === "list"
                        ? "bg-white text-[#082B50] shadow-xs"
                        : "text-slate-400 hover:text-slate-600"
                        }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Filter Badges Strip */}
              {hasActiveFilters && (
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Active Filters:
                  </span>
                  {selectedDestination !== "all" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-semibold border border-[#DCEAF3]">
                      <span>Destination: {selectedDestination.toUpperCase()}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedDestination("all")}
                        aria-label="Clear destination filter"
                        className="text-slate-400 hover:text-[#F15A24] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedLocation.trim() && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-semibold border border-[#DCEAF3]">
                      <span>Location: {selectedLocation}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedLocation("")}
                        aria-label="Clear travel location filter"
                        className="text-slate-400 hover:text-[#F15A24] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedCategory !== "all" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-semibold border border-[#DCEAF3]">
                      <span>Category: {selectedCategory}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedCategory("all")}
                        aria-label="Clear category filter"
                        className="text-slate-400 hover:text-[#F15A24] cursor-pointer"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </span>
                  )}
                  {selectedDurations.map((d) => (
                    <span
                      key={d}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-semibold border border-[#DCEAF3]"
                    >
                      <span>
                        {durationOptions.find((opt) => opt.id === d)?.label || d}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleDuration(d)}
                        aria-label={`Clear duration filter ${d}`}
                        className="text-slate-400 hover:text-[#F15A24] cursor-pointer"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                  {maxPrice !== null && maxPrice < priceBounds.max && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-semibold border border-[#DCEAF3]">
                      <span>Max Price: {formatCurrency(maxPrice)}</span>
                      <button
                        type="button"
                        onClick={() => setMaxPrice(null)}
                        aria-label="Clear max price filter"
                        className="text-slate-400 hover:text-[#F15A24] cursor-pointer"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </span>
                  )}
                  {searchQuery && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-semibold border border-[#DCEAF3]">
                      <span>Keyword: {searchQuery}</span>
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear keyword filter"
                        className="text-slate-400 hover:text-[#F15A24] cursor-pointer"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </span>
                  )}
                </div>
              )}
              {/* Category Quick Filter Pills */}
              {!loading && !error && availableCategories.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-5">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${selectedCategory === "all"
                      ? "bg-[#082B50] text-white border-[#082B50] shadow-xs"
                      : "bg-white text-[#082B50] border-[#DCEAF3] hover:border-[#F15A24]/60"
                      }`}
                  >
                    All Categories ({baseFilteredTours.length})
                  </button>
                  {availableCategories.map((cat) => {
                    const isSelected =
                      selectedCategory.toLowerCase() === cat.name.toLowerCase();
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => setSelectedCategory(cat.name)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${isSelected
                          ? "bg-[#F15A24] text-white border-[#F15A24] shadow-xs"
                          : "bg-white text-[#082B50] border-[#DCEAF3] hover:border-[#F15A24]/60"
                          }`}
                      >
                        {cat.name} ({cat.count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 1. LOADING STATE */}
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl border border-[#E5EAF1] overflow-hidden shadow-xs animate-pulse flex flex-col"
                  >
                    <div className="aspect-[16/10] w-full bg-slate-200" />
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <div className="h-4 w-20 bg-slate-200 rounded-full" />
                          <div className="h-4 w-16 bg-slate-200 rounded-full" />
                        </div>
                        <div className="h-5 bg-slate-200 rounded-md w-4/5" />
                        <div className="h-3.5 bg-slate-200 rounded-md w-3/5" />
                      </div>
                      <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                        <div className="h-5 w-24 bg-slate-200 rounded-md" />
                        <div className="h-8 w-24 bg-slate-200 rounded-xl" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 2. ERROR STATE */}
            {!loading && error && (
              <div className="py-20 text-center max-w-md mx-auto bg-white rounded-2xl border border-red-200 p-8 shadow-xs">
                <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="text-base font-bold text-[#082B50] font-display">
                  Unable to Load Tour Packages
                </h3>
                <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed mb-5">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={fetchTours}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F15A24] hover:bg-[#d94815] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {/* 3. EMPTY STATE */}
            {!loading && !error && filteredTours.length === 0 && (
              <div className="py-20 text-center max-w-md mx-auto bg-white rounded-2xl border border-[#E5EAF1] p-8 shadow-xs">
                <div className="w-14 h-14 rounded-full bg-[#EAF6FC] text-[#082B50] flex items-center justify-center mx-auto mb-4">
                  <Compass className="w-7 h-7 text-[#082B50]" />
                </div>
                <h3 className="text-base font-bold text-[#082B50] font-display">
                  No Matching Packages Found
                </h3>
                <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                  We couldn&apos;t find any tour packages matching your active filters. Try broadening your criteria or resetting filters.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#082B50] text-white text-xs font-bold hover:bg-[#123F68] transition-colors cursor-pointer shadow-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            )}

            {/* 4. SUCCESS STATE: Category-Wise Package Sections (Grid) or Flat List */}
            {!loading && !error && filteredTours.length > 0 && (
              selectedCategory === "all" && viewMode === "grid" ? (
                <div className="space-y-10">
                  {categorySections.map((section) => (
                    <section
                      key={section.category}
                      aria-label={`${section.category} Tour Packages`}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#DCEAF3]">
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-lg sm:text-xl font-extrabold text-[#082B50] font-display tracking-tight">
                            {section.category} Tour Packages
                          </h2>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-bold border border-[#DCEAF3]">
                            {section.tours.length}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedCategory(section.category)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#F15A24] hover:text-[#d94815] transition-colors cursor-pointer shrink-0"
                        >
                          <span>View All</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6">
                        {section.tours.map((tour) => renderTourCard(tour))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <div
                  className={
                    viewMode === "grid"
                      ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6"
                      : "space-y-4"
                  }
                >
                  {filteredTours.map((tour) => renderTourCard(tour))}
                </div>
              )
            )}

            {/* Custom Trip Planner CTA Bar */}
            {!loading && !error && filteredTours.length > 0 && (
              <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#082B50] via-[#123F68] to-[#082B50] text-white flex flex-col sm:flex-row items-center justify-between gap-5 shadow-lg border border-[#082B50]/30">
                <div className="text-center sm:text-left">
                  <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#F15A24] text-white text-[11px] font-bold uppercase tracking-wider mb-2">
                    <Sparkles className="w-3 h-3 text-white" />
                    <span>Personalized Holidays</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black font-display tracking-tight">
                    Can&apos;t find your ideal package?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-xl">
                    Our travel specialists will design a personalized itinerary tailored to your dates, preferences, and group size.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenEnquiry("Custom Trip", "All Packages Bottom CTA")}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F15A24] hover:bg-[#d94815] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg active:scale-95 transition-all cursor-pointer shrink-0 min-h-[46px]"
                >
                  <span>Plan Custom Trip</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Explore Packages by State and City (Strictly Audited Data) */}
            {visibleClusterGroups.length > 0 && (
              <section
                aria-label="Explore Packages by State and City"
                className="mt-12 rounded-2xl bg-white border border-[#DCEAF3] p-6 sm:p-8 shadow-xs"
              >
                <div className="mb-6">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F15A24] mb-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Verified Destination Clusters</span>
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#082B50] font-display tracking-tight">
                    Explore Packages by State and City
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    Browse dedicated regional and city tour pages generated strictly from our active published itineraries.
                  </p>
                </div>

                <div className="space-y-6">
                  {visibleClusterGroups.map((group) => (
                    <div
                      key={group.destinationSlug}
                      className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold text-[#082B50]">
                            {group.destinationName}
                          </h3>
                          <span className="text-xs font-semibold text-slate-500">
                            ({group.stateName})
                          </span>
                        </div>
                        {group.stateCluster && (
                          <Link
                            href={group.stateCluster.urlPath}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#082B50] hover:bg-[#123F68] text-white text-xs font-bold transition-colors"
                          >
                            <span>{group.stateName} Packages</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>

                      {group.originCityClusters.length > 0 && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                            Departure / Pickup Cities
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {group.originCityClusters.map((oc) => (
                              <Link
                                key={oc.id}
                                href={oc.urlPath}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#DCEAF3] hover:border-[#F15A24] text-xs font-semibold text-[#082B50] hover:text-[#F15A24] transition-colors"
                              >
                                <span>From {oc.cityName}</span>
                                <span className="text-[10px] text-slate-400">
                                  ({oc.tours.length})
                                </span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                      {group.destinationCityClusters.length > 0 && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                            Cities & Places Covered
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {group.destinationCityClusters.map((dc) => (
                              <Link
                                key={dc.id}
                                href={dc.urlPath}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF6FC]/70 border border-[#DCEAF3] hover:border-[#F15A24] text-xs font-semibold text-[#082B50] hover:text-[#F15A24] transition-colors"
                              >
                                <span>{dc.cityName}</span>
                                <span className="text-[10px] text-slate-500">
                                  ({dc.tours.length})
                                </span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* How to Choose the Right Package Guide */}
            <section className="mt-10 rounded-2xl bg-white border border-[#DCEAF3] p-6 sm:p-8 shadow-xs">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#082B50] font-display mb-2">
                How to Choose the Right Tour Package
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
                Compare verified itineraries by trip duration, pickup hub, and travel theme to find the right fit for your family, couple, or group getaway.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: "Match Your Trip Duration",
                    desc: "Select 4–6 day circuits for focused highlights or 7+ day itineraries for deeper regional exploration.",
                  },
                  {
                    title: "Check Pickup & Drop Hubs",
                    desc: "Choose itineraries with verified airport or railway station pickups (such as Srinagar, Jammu, or Bhubaneswar).",
                  },
                  {
                    title: "Pick Your Travel Theme",
                    desc: "Browse by actual package categories—from Himalayan Escapes and Cultural circuits to Wildlife & Craft trails.",
                  },
                  {
                    title: "Customize Anytime",
                    desc: "Every package can be tailored for hotel category, meal plans, and private vehicle upgrades.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-4 rounded-xl bg-[#F5F8FC] border border-[#E5EAF1]"
                  >
                    <h3 className="text-xs font-extrabold text-[#082B50] mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </main>
        </div>
      </section>

      {/* ===================================================================
          3. MOBILE FILTER SLIDE-OVER DRAWER
          =================================================================== */}
      {mobileFilterOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileFilterOpen(false)}
          />

          {/* Slide-over panel */}
          <div className="relative w-full max-w-xs sm:max-w-sm bg-[#F8FAFC] h-full shadow-2xl flex flex-col justify-between z-10 overflow-y-auto">
            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5EAF1]">
                <h3 className="font-extrabold text-base text-[#082B50] font-display">
                  Filter Packages
                </h3>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-300 flex items-center justify-center text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderFilterSidebar()}
            </div>

            <div className="p-4 border-t border-[#E5EAF1] bg-white sticky bottom-0 flex gap-2.5">
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex-1 py-2.5 px-3 rounded-xl border border-[#E5EAF1] text-[#082B50] text-xs font-bold hover:bg-slate-50 transition-colors"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#F15A24] text-white text-xs font-bold hover:bg-[#d94815] transition-colors shadow-xs"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Enquiry Modal */}
      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDestination={selectedTourName}
        packageInfo={selectedPackageInfo}
      />

      {/* Mobile Sticky Bottom Action Bar */}
      <MobileBottomBar onOpenEnquiry={() => handleOpenEnquiry("Custom Domestic Holiday")} />
    </>
  );
}

export default function TourPackagesPage({
  clusterGroups = [],
  faqSlot,
}: PackagesPageClientProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] pb-24 md:pb-0 font-sans text-[#172B4D]">
      <TopBar />
      <Header />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center text-xs text-[#64748B]">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#F15A24]" />
              Loading tour packages...
            </div>
          }
        >
          <TourPackagesContent clusterGroups={clusterGroups} />
        </Suspense>
        {faqSlot}
        <RelatedArticles
          heading="Destination Planning Guides & Seasonal Tips"
          articles={getRelatedGuidesForDestination("kashmir")}
        />
      </main>
      <Footer />
      <FloatingContact />
    </div>
  );
}
