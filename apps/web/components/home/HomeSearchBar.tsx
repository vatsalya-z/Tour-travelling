"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useId,
  useTransition,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  Navigation,
  Sparkles,
  ChevronDown,
  X,
  RotateCcw,
  Compass,
  Loader2,
  AlertCircle,
  Check,
  ArrowUpRight,
} from "lucide-react";
import {
  AutocompleteSuggestion,
  buildSearchCatalogIndex,
  getCachedToursForQuery,
  matchesDestinationScope,
  matchesTourLocation,
  matchesTourQuery,
  SearchCatalogIndex,
  searchPublishedToursClient,
} from "@/lib/tour-search";

interface HomeSearchBarProps {
  initialCatalog?: SearchCatalogIndex;
}

type ActiveDropdown = "destination" | "location" | "category" | null;

const EMPTY_CATALOG: SearchCatalogIndex = {
  destinations: [],
  cities: [],
  categories: [],
  tours: [],
};

export default function HomeSearchBar({ initialCatalog }: HomeSearchBarProps) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();

  const destInputId = useId();
  const locInputId = useId();
  const catBtnId = useId();
  const destListboxId = useId();
  const locListboxId = useId();
  const catListboxId = useId();
  const formHeadingId = useId();

  // Base catalog (server-seeded when available, otherwise lazily hydrated once)
  const [catalog, setCatalog] = useState<SearchCatalogIndex>(
    initialCatalog && initialCatalog.tours.length > 0 ? initialCatalog : EMPTY_CATALOG
  );
  const [catalogLoading, setCatalogLoading] = useState<boolean>(
    !initialCatalog || initialCatalog.tours.length === 0
  );
  const [catalogError, setCatalogError] = useState<string | null>(null);

  // User search selections
  const [destination, setDestination] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("all");

  // Dropdown & keyboard focus states
  const [openDropdown, setOpenDropdown] = useState<ActiveDropdown>(null);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);

  // Debounced live Supabase autocomplete state
  const [remoteCatalog, setRemoteCatalog] = useState<SearchCatalogIndex | null>(null);
  const [isFetchingSuggestions, setIsFetchingSuggestions] = useState(false);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);
  const [retryTick, setSuggestionRetryTick] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const destInputRef = useRef<HTMLInputElement>(null);
  const locInputRef = useRef<HTMLInputElement>(null);
  const catBtnRef = useRef<HTMLButtonElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastFetchedKeyRef = useRef<string>("");

  // Sync if initialCatalog prop updates
  useEffect(() => {
    if (initialCatalog && initialCatalog.tours.length > 0) {
      setCatalog(initialCatalog);
      setCatalogLoading(false);
      setCatalogError(null);
    }
  }, [initialCatalog]);

  // Fallback initial load ONLY if server did not pass initialCatalog
  const loadBaseCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const tours = await searchPublishedToursClient("");
      setCatalog(buildSearchCatalogIndex(tours));
    } catch (err) {
      setCatalogError(
        err instanceof Error ? err.message : "Unable to load search options."
      );
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!initialCatalog || initialCatalog.tours.length === 0) {
      loadBaseCatalog();
    }
  }, [initialCatalog, loadBaseCatalog]);

  // Close open dropdown on outside pointer interaction
  useEffect(() => {
    const handleOutsidePointer = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointer);
    };
  }, []);

  // Active typing query for whichever text combobox is currently open
  const activeTypedQuery = useMemo(() => {
    if (openDropdown === "destination") return destination.trim();
    if (openDropdown === "location") return location.trim();
    return "";
  }, [openDropdown, destination, location]);

  // Debounced live Supabase query for autocomplete suggestions
  useEffect(() => {
    if (openDropdown !== "destination" && openDropdown !== "location") {
      setIsFetchingSuggestions(false);
      setSuggestionError(null);
      return;
    }

    const normalized = activeTypedQuery.toLowerCase();
    if (normalized.length < 2) {
      setRemoteCatalog(null);
      setIsFetchingSuggestions(false);
      setSuggestionError(null);
      lastFetchedKeyRef.current = "";
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      return;
    }

    // Return immediately from cache without network call if already fetched
    const cached = getCachedToursForQuery(normalized);
    if (cached) {
      setRemoteCatalog(buildSearchCatalogIndex(cached));
      setIsFetchingSuggestions(false);
      setSuggestionError(null);
      lastFetchedKeyRef.current = normalized;
      return;
    }

    // Prevent duplicate request if same query is already completed (unless retrying)
    if (lastFetchedKeyRef.current === `${normalized}:${retryTick}`) {
      return;
    }

    setIsFetchingSuggestions(true);
    setSuggestionError(null);

    const timer = setTimeout(async () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const remoteTours = await searchPublishedToursClient(
          activeTypedQuery,
          controller.signal
        );
        if (!controller.signal.aborted) {
          lastFetchedKeyRef.current = `${normalized}:${retryTick}`;
          setRemoteCatalog(buildSearchCatalogIndex(remoteTours));
          setSuggestionError(null);
          setIsFetchingSuggestions(false);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setSuggestionError(
          err instanceof Error ? err.message : "Could not fetch live suggestions."
        );
        setIsFetchingSuggestions(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
    };
  }, [activeTypedQuery, openDropdown, retryTick]);

  // Cleanup in-flight request on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Merge base catalog with any live remote matches without duplicates
  const effectiveCatalog = useMemo<SearchCatalogIndex>(() => {
    if (!remoteCatalog) return catalog;

    const destByKey = new Map(
      catalog.destinations.map((d) => [d.state.toLowerCase(), d])
    );
    for (const d of remoteCatalog.destinations) {
      if (!destByKey.has(d.state.toLowerCase())) {
        destByKey.set(d.state.toLowerCase(), d);
      }
    }

    const cityByKey = new Map(
      catalog.cities.map((c) => [c.name.toLowerCase(), c])
    );
    for (const c of remoteCatalog.cities) {
      if (!cityByKey.has(c.name.toLowerCase())) {
        cityByKey.set(c.name.toLowerCase(), c);
      }
    }

    const catByKey = new Map(
      catalog.categories.map((c) => [c.name.toLowerCase(), c])
    );
    for (const c of remoteCatalog.categories) {
      if (!catByKey.has(c.name.toLowerCase())) {
        catByKey.set(c.name.toLowerCase(), c);
      }
    }

    const tourById = new Map(catalog.tours.map((t) => [t.id, t]));
    for (const t of remoteCatalog.tours) {
      if (!tourById.has(t.id)) {
        tourById.set(t.id, t);
      }
    }

    return {
      destinations: Array.from(destByKey.values()),
      cities: Array.from(cityByKey.values()),
      categories: Array.from(catByKey.values()),
      tours: Array.from(tourById.values()),
    };
  }, [catalog, remoteCatalog]);

  // Cities scoped to selected destination (when destination matches an existing state/destination)
  const matchedDestinationScope = useMemo(() => {
    const dq = destination.trim().toLowerCase();
    if (!dq) return null;
    return (
      effectiveCatalog.destinations.find(
        (d) =>
          d.name.toLowerCase() === dq ||
          d.state.toLowerCase() === dq ||
          matchesDestinationScope(d.state, dq)
      ) || null
    );
  }, [destination, effectiveCatalog.destinations]);

  const scopedCities = useMemo(() => {
    if (!matchedDestinationScope) return effectiveCatalog.cities;
    const filtered = effectiveCatalog.cities.filter((c) =>
      matchesDestinationScope(c.state, matchedDestinationScope.state)
    );
    return filtered.length > 0 ? filtered : effectiveCatalog.cities;
  }, [effectiveCatalog.cities, matchedDestinationScope]);

  const dynamicLocationPlaceholder = useMemo(() => {
    const sample = scopedCities.slice(0, 3).map((c) => c.name);
    if (sample.length > 0) {
      return `${sample.join(", ")}...`;
    }
    return "Search city or travel hub...";
  }, [scopedCities]);

  // Contextual category counts based on currently entered Destination & Travel Location
  const contextualCategories = useMemo(() => {
    const matchingTours = effectiveCatalog.tours.filter((t) => {
      const destOk = destination.trim()
        ? matchesTourQuery(
            {
              name: t.name,
              slug: t.slug,
              state: t.state,
              destination: { name: t.destinationName, state: t.state },
              category: t.category,
              route: t.route,
              pickup_location: t.pickup_location,
            },
            destination
          ) || t.cities.some((c) => c.toLowerCase().includes(destination.trim().toLowerCase()))
        : true;

      const locOk = location.trim()
        ? matchesTourLocation(
            {
              name: t.name,
              route: t.route,
              pickup_location: t.pickup_location,
            },
            location
          ) || t.cities.some((c) => c.toLowerCase().includes(location.trim().toLowerCase()))
        : true;

      return destOk && locOk;
    });

    const contextualCounts = new Map<string, number>();
    for (const t of matchingTours) {
      const key = t.category.toLowerCase();
      contextualCounts.set(key, (contextualCounts.get(key) || 0) + 1);
    }

    return {
      totalMatching: matchingTours.length,
      items: effectiveCatalog.categories
        .map((cat) => ({
          name: cat.name,
          totalCount: cat.tourCount,
          contextualCount:
            destination.trim() || location.trim()
              ? contextualCounts.get(cat.name.toLowerCase()) || 0
              : cat.tourCount,
        }))
        .sort((a, b) => {
          if (b.contextualCount !== a.contextualCount) {
            return b.contextualCount - a.contextualCount;
          }
          return b.totalCount - a.totalCount;
        }),
    };
  }, [effectiveCatalog.categories, effectiveCatalog.tours, destination, location]);

  // Autocomplete Suggestions for Destination Combobox
  const destinationSuggestions = useMemo<AutocompleteSuggestion[]>(() => {
    const q = destination.trim().toLowerCase();

    if (!q) {
      return effectiveCatalog.destinations.map((d) => ({
        id: `dest-${d.slug}`,
        kind: "destination",
        label: d.name,
        sublabel:
          d.cities.length > 0
            ? `${d.tourCount} ${d.tourCount === 1 ? "package" : "packages"} · ${d.cities
                .slice(0, 3)
                .join(", ")}`
            : `${d.tourCount} published ${d.tourCount === 1 ? "package" : "packages"}`,
        value: d.name,
        state: d.state,
        tourCount: d.tourCount,
      }));
    }

    const suggestions: AutocompleteSuggestion[] = [];

    // 1. Matching Destinations / States
    const matchingDests = effectiveCatalog.destinations
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.state.toLowerCase().includes(q) ||
          matchesDestinationScope(d.state, q)
      )
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
        const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
        return aStarts - bStarts || b.tourCount - a.tourCount;
      });

    for (const d of matchingDests.slice(0, 4)) {
      suggestions.push({
        id: `dest-${d.slug}`,
        kind: "destination",
        label: d.name,
        sublabel: `${d.state} · ${d.tourCount} ${
          d.tourCount === 1 ? "package" : "packages"
        }`,
        value: d.name,
        state: d.state,
        tourCount: d.tourCount,
      });
    }

    // 2. Matching Cities
    const matchingCities = effectiveCatalog.cities
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.state.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
        const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
        return aStarts - bStarts || b.tourCount - a.tourCount;
      });

    for (const c of matchingCities.slice(0, 4)) {
      suggestions.push({
        id: `city-${c.name.toLowerCase()}`,
        kind: "city",
        label: c.name,
        sublabel: `${c.state}${c.isPickupHub ? " · Pickup Hub" : ""} · ${c.tourCount} ${
          c.tourCount === 1 ? "package" : "packages"
        }`,
        value: c.name,
        state: c.state,
        tourCount: c.tourCount,
      });
    }

    // 3. Matching Categories
    const matchingCats = effectiveCatalog.categories.filter((cat) =>
      cat.name.toLowerCase().includes(q)
    );
    for (const cat of matchingCats.slice(0, 2)) {
      suggestions.push({
        id: `cat-${cat.name.toLowerCase()}`,
        kind: "category",
        label: cat.name,
        sublabel: `Package Category · ${cat.tourCount} ${
          cat.tourCount === 1 ? "package" : "packages"
        }`,
        value: cat.name,
        category: cat.name,
        tourCount: cat.tourCount,
      });
    }

    // 4. Matching Published Tour Packages
    const matchingTours = effectiveCatalog.tours
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.state.toLowerCase().includes(q) ||
          t.destinationName.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.route || "").toLowerCase().includes(q) ||
          t.cities.some((c) => c.toLowerCase().includes(q))
      )
      .slice(0, 4);

    for (const t of matchingTours) {
      suggestions.push({
        id: `pkg-${t.id}`,
        kind: "package",
        label: t.name,
        sublabel: `${t.days}D/${t.nights}N · ${t.state} · ${t.category}`,
        value: t.name,
        state: t.state,
        category: t.category,
        slug: t.slug,
        days: t.days,
        nights: t.nights,
      });
    }

    return suggestions;
  }, [destination, effectiveCatalog]);

  // Autocomplete Suggestions for Travel Location (City) Combobox
  const locationSuggestions = useMemo<AutocompleteSuggestion[]>(() => {
    const q = location.trim().toLowerCase();
    const pool = q ? effectiveCatalog.cities : scopedCities;

    const matched = pool
      .filter((c) => {
        const matchesText = !q || c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q);
        if (!matchesText) return false;
        if (matchedDestinationScope) {
          return matchesDestinationScope(c.state, matchedDestinationScope.state);
        }
        return true;
      })
      .sort((a, b) => {
        if (q) {
          const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
          const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
          if (aStarts !== bStarts) return aStarts - bStarts;
        }
        if (a.isPickupHub !== b.isPickupHub) return a.isPickupHub ? -1 : 1;
        return b.tourCount - a.tourCount || a.name.localeCompare(b.name);
      });

    return matched.slice(0, 10).map((c) => ({
      id: `loc-${c.name.toLowerCase()}`,
      kind: "city",
      label: c.name,
      sublabel: `${c.state}${c.isPickupHub ? " · Departure / Pickup Hub" : ""} · ${
        c.tourCount
      } ${c.tourCount === 1 ? "package" : "packages"}`,
      value: c.name,
      state: c.state,
      tourCount: c.tourCount,
    }));
  }, [location, effectiveCatalog.cities, scopedCities, matchedDestinationScope]);

  // Category options list including "All Categories" at index 0
  const categoryOptions = useMemo(() => {
    return [
      {
        value: "all",
        label: "All Categories",
        count: contextualCategories.totalMatching,
      },
      ...contextualCategories.items.map((item) => ({
        value: item.name,
        label: item.name,
        count: item.contextualCount,
      })),
    ];
  }, [contextualCategories]);

  const hasAnyFilter =
    destination.trim().length > 0 ||
    location.trim().length > 0 ||
    category !== "all";

  const handleResetAll = () => {
    setDestination("");
    setLocation("");
    setCategory("all");
    setOpenDropdown(null);
    setHighlightedIndex(-1);
    setSuggestionError(null);
  };

  const buildSearchUrl = useCallback(
    (overrides?: {
      destination?: string;
      location?: string;
      category?: string;
    }) => {
      const destVal = (
        overrides?.destination !== undefined ? overrides.destination : destination
      ).trim();
      const locVal = (
        overrides?.location !== undefined ? overrides.location : location
      ).trim();
      const catVal = (
        overrides?.category !== undefined ? overrides.category : category
      ).trim();

      const params = new URLSearchParams();
      if (destVal) {
        params.set("search", destVal);
      }
      if (locVal) {
        params.set("location", locVal);
      }
      if (catVal && catVal.toLowerCase() !== "all") {
        params.set("category", catVal);
      }

      const qs = params.toString();
      return qs ? `/packages?${qs}` : "/packages";
    },
    [destination, location, category]
  );

  const navigateToResults = useCallback(
    (overrides?: {
      destination?: string;
      location?: string;
      category?: string;
    }) => {
      const targetUrl = buildSearchUrl(overrides);
      setOpenDropdown(null);
      setHighlightedIndex(-1);
      startTransition(() => {
        router.push(targetUrl);
      });
    },
    [buildSearchUrl, router]
  );

  const handleSelectDestinationSuggestion = (item: AutocompleteSuggestion) => {
    if (item.kind === "category" && item.category) {
      setCategory(item.category);
      if (
        destination.trim().toLowerCase() === item.category.toLowerCase() ||
        item.category.toLowerCase().includes(destination.trim().toLowerCase())
      ) {
        setDestination("");
      }
    } else {
      setDestination(item.value);
    }
    setOpenDropdown(null);
    setHighlightedIndex(-1);
  };

  const handleSelectLocationSuggestion = (item: AutocompleteSuggestion) => {
    setLocation(item.value);
    setOpenDropdown(null);
    setHighlightedIndex(-1);
  };

  const handleSelectCategoryOption = (val: string) => {
    setCategory(val);
    setOpenDropdown(null);
    setHighlightedIndex(-1);
    catBtnRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigateToResults();
  };

  // Keyboard navigation for Destination Combobox
  const handleDestinationKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (openDropdown !== "destination") {
        setOpenDropdown("destination");
        setHighlightedIndex(destinationSuggestions.length > 0 ? 0 : -1);
      } else if (destinationSuggestions.length > 0) {
        setHighlightedIndex((prev) =>
          prev < destinationSuggestions.length - 1 ? prev + 1 : 0
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (openDropdown === "destination" && destinationSuggestions.length > 0) {
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : destinationSuggestions.length - 1
        );
      }
    } else if (e.key === "Enter") {
      if (
        openDropdown === "destination" &&
        highlightedIndex >= 0 &&
        highlightedIndex < destinationSuggestions.length
      ) {
        e.preventDefault();
        handleSelectDestinationSuggestion(destinationSuggestions[highlightedIndex]);
      }
    } else if (e.key === "Escape") {
      if (openDropdown === "destination") {
        e.preventDefault();
        setOpenDropdown(null);
        setHighlightedIndex(-1);
      }
    }
  };

  // Keyboard navigation for Location Combobox
  const handleLocationKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (openDropdown !== "location") {
        setOpenDropdown("location");
        setHighlightedIndex(locationSuggestions.length > 0 ? 0 : -1);
      } else if (locationSuggestions.length > 0) {
        setHighlightedIndex((prev) =>
          prev < locationSuggestions.length - 1 ? prev + 1 : 0
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (openDropdown === "location" && locationSuggestions.length > 0) {
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : locationSuggestions.length - 1
        );
      }
    } else if (e.key === "Enter") {
      if (
        openDropdown === "location" &&
        highlightedIndex >= 0 &&
        highlightedIndex < locationSuggestions.length
      ) {
        e.preventDefault();
        handleSelectLocationSuggestion(locationSuggestions[highlightedIndex]);
      }
    } else if (e.key === "Escape") {
      if (openDropdown === "location") {
        e.preventDefault();
        setOpenDropdown(null);
        setHighlightedIndex(-1);
      }
    }
  };

  // Keyboard navigation for Category Dropdown Button & Listbox
  const handleCategoryKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (openDropdown !== "category") {
        const currentIdx = Math.max(
          0,
          categoryOptions.findIndex(
            (o) => o.value.toLowerCase() === category.toLowerCase()
          )
        );
        setOpenDropdown("category");
        setHighlightedIndex(currentIdx);
      } else {
        setHighlightedIndex((prev) =>
          prev < categoryOptions.length - 1 ? prev + 1 : 0
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (openDropdown !== "category") {
        setOpenDropdown("category");
        setHighlightedIndex(categoryOptions.length - 1);
      } else {
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : categoryOptions.length - 1
        );
      }
    } else if (e.key === "Home" && openDropdown === "category") {
      e.preventDefault();
      setHighlightedIndex(0);
    } else if (e.key === "End" && openDropdown === "category") {
      e.preventDefault();
      setHighlightedIndex(categoryOptions.length - 1);
    } else if (
      (e.key === "Enter" || e.key === " ") &&
      openDropdown === "category" &&
      highlightedIndex >= 0 &&
      highlightedIndex < categoryOptions.length
    ) {
      e.preventDefault();
      handleSelectCategoryOption(categoryOptions[highlightedIndex].value);
    } else if (e.key === "Escape" && openDropdown === "category") {
      e.preventDefault();
      setOpenDropdown(null);
      setHighlightedIndex(-1);
      catBtnRef.current?.focus();
    }
  };

  // Dynamic Quick Search Chips generated strictly from actual published destinations & categories
  const quickSearchChips = useMemo(() => {
    const chips: Array<{
      label: string;
      kind: "destination" | "city" | "category";
      value: string;
    }> = [];

    for (const d of effectiveCatalog.destinations.slice(0, 4)) {
      const shortName = d.name.includes("Kashmir") ? "Kashmir" : d.name;
      chips.push({ label: shortName, kind: "destination", value: shortName });
    }

    for (const c of effectiveCatalog.cities.slice(0, 2)) {
      chips.push({ label: c.name, kind: "city", value: c.name });
    }

    for (const cat of effectiveCatalog.categories.slice(0, 2)) {
      chips.push({ label: cat.name, kind: "category", value: cat.name });
    }

    return chips;
  }, [effectiveCatalog]);

  const renderSuggestionIcon = (kind: AutocompleteSuggestion["kind"]) => {
    if (kind === "destination") {
      return (
        <span className="w-8 h-8 rounded-lg bg-[#EAF6FC] text-[#082B50] flex items-center justify-center shrink-0">
          <MapPin className="w-4 h-4 text-[#F15A24]" aria-hidden="true" />
        </span>
      );
    }
    if (kind === "city") {
      return (
        <span className="w-8 h-8 rounded-lg bg-orange-50 text-[#F15A24] flex items-center justify-center shrink-0">
          <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      );
    }
    if (kind === "category") {
      return (
        <span className="w-8 h-8 rounded-lg bg-[#EAF6FC] text-[#082B50] flex items-center justify-center shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-[#F15A24]" aria-hidden="true" />
        </span>
      );
    }
    return (
      <span className="w-8 h-8 rounded-lg bg-[#082B50]/10 text-[#082B50] flex items-center justify-center shrink-0">
        <Compass className="w-4 h-4 text-[#082B50]" aria-hidden="true" />
      </span>
    );
  };

  const selectedCategoryLabel =
    category === "all"
      ? "All Categories"
      : categoryOptions.find(
          (c) => c.value.toLowerCase() === category.toLowerCase()
        )?.label || category;

  return (
    <section
      aria-labelledby={formHeadingId}
      className="relative z-30 w-full bg-gradient-to-b from-[#EAF6FC]/65 via-[#F8FAFC] to-white border-b border-[#DCEAF3]/80"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 lg:py-7">
        <search
          ref={containerRef}
          aria-label="Search tour packages, destinations, cities, and categories"
          className="w-full"
        >
          {/* Main Search Card Container */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#DCEAF3] shadow-[0_12px_36px_-10px_rgba(8,43,80,0.12)] p-3.5 sm:p-4 lg:p-3">
            {/* Compact Header Row (Mobile & Tablet Title + Reset button) */}
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E5EAF1] lg:hidden">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-[#EAF6FC] flex items-center justify-center shrink-0">
                  <Compass
                    className="w-4 h-4 text-[#F15A24]"
                    aria-hidden="true"
                  />
                </span>
                <h2
                  id={formHeadingId}
                  className="text-sm sm:text-base font-extrabold text-[#082B50] font-display truncate"
                >
                  Find Your Ideal Holiday
                </h2>
              </div>

              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-[#F15A24] hover:bg-orange-50 active:scale-95 transition-all cursor-pointer shrink-0 min-h-[34px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Screen-reader heading for desktop */}
            <h2 id={`${formHeadingId}-desktop`} className="sr-only">
              Search Tour Packages by Destination, Travel Location, and Category
            </h2>

            <form
              action="/packages"
              method="GET"
              onSubmit={handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3 lg:gap-0 lg:items-center"
            >
              {/* =============================================================
                  1. DESTINATION / STATE FIELD
                 ============================================================= */}
              <div className="relative lg:col-span-4 lg:pr-2.5 lg:border-r lg:border-[#E5EAF1]">
                <div
                  className={`flex items-center gap-2.5 sm:gap-3 px-3.5 py-2.5 rounded-xl sm:rounded-2xl border transition-all min-h-[56px] ${
                    openDropdown === "destination"
                      ? "bg-white border-[#082B50] ring-2 ring-[#082B50]/15 shadow-xs"
                      : "bg-[#F8FAFC] lg:bg-transparent border-[#DCEAF3] lg:border-transparent hover:bg-[#F8FAFC] hover:border-[#DCEAF3]"
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#EAF6FC] border border-[#DCEAF3]/80 flex items-center justify-center shrink-0 text-[#F15A24]">
                    <MapPin className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor={destInputId}
                      className="block text-[11px] font-extrabold uppercase tracking-wider text-[#082B50] leading-tight mb-0.5 cursor-pointer"
                    >
                      Destination
                    </label>
                    <input
                      ref={destInputRef}
                      id={destInputId}
                      name="search"
                      type="text"
                      role="combobox"
                      aria-expanded={openDropdown === "destination"}
                      aria-controls={destListboxId}
                      aria-autocomplete="list"
                      aria-activedescendant={
                        openDropdown === "destination" &&
                        highlightedIndex >= 0 &&
                        destinationSuggestions[highlightedIndex]
                          ? `${destListboxId}-opt-${highlightedIndex}`
                          : undefined
                      }
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="search"
                      placeholder="Kashmir, Odisha, Rajasthan..."
                      value={destination}
                      onFocus={() => {
                        setOpenDropdown("destination");
                        setHighlightedIndex(-1);
                      }}
                      onChange={(e) => {
                        setDestination(e.target.value);
                        setOpenDropdown("destination");
                        setHighlightedIndex(0);
                      }}
                      onKeyDown={handleDestinationKeyDown}
                      className="w-full bg-transparent text-base sm:text-sm font-bold text-[#10264A] placeholder:text-slate-400 placeholder:font-medium focus:outline-none truncate"
                    />
                  </div>

                  {openDropdown === "destination" &&
                  (isFetchingSuggestions || catalogLoading) ? (
                    <Loader2
                      className="w-4 h-4 text-[#F15A24] animate-spin shrink-0"
                      aria-hidden="true"
                    />
                  ) : destination ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDestination("");
                        setHighlightedIndex(-1);
                        destInputRef.current?.focus();
                      }}
                      aria-label="Clear destination"
                      className="w-7 h-7 rounded-full hover:bg-slate-200/70 text-slate-400 hover:text-[#082B50] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        if (openDropdown === "destination") {
                          setOpenDropdown(null);
                        } else {
                          setOpenDropdown("destination");
                          destInputRef.current?.focus();
                        }
                      }}
                      aria-label="Toggle destination suggestions"
                      className="w-7 h-7 rounded-full text-slate-400 hover:text-[#082B50] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          openDropdown === "destination"
                            ? "rotate-180 text-[#F15A24]"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                {/* Destination Dropdown Panel: In-flow on mobile (<sm) to prevent overflow, floating popover on sm+ */}
                {openDropdown === "destination" && (
                  <div
                    id={destListboxId}
                    role="listbox"
                    aria-label="Destination and package suggestions"
                    className="mt-2 sm:mt-0 sm:absolute sm:left-0 sm:top-[calc(100%+10px)] w-full sm:min-w-[330px] lg:min-w-[380px] max-w-full bg-white rounded-2xl border border-[#DCEAF3] shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="px-3.5 py-2 bg-[#F8FAFC] border-b border-[#E5EAF1] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#082B50]">
                        {destination.trim()
                          ? "Matching Suggestions"
                          : "Popular Destinations & States"}
                      </span>
                      {(isFetchingSuggestions || catalogLoading) && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F15A24]">
                          <Loader2
                            className="w-3 h-3 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Searching...</span>
                        </span>
                      )}
                    </div>

                    {/* Error state if fetch failed and no matches */}
                    {(suggestionError || catalogError) &&
                      destinationSuggestions.length === 0 && (
                        <div className="p-4 text-center space-y-2">
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600">
                            <AlertCircle className="w-4 h-4" aria-hidden="true" />
                            <span>{suggestionError || catalogError}</span>
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => {
                                if (catalogError) loadBaseCatalog();
                                else setSuggestionRetryTick((t) => t + 1);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#082B50] text-white text-xs font-bold hover:bg-[#123F68] cursor-pointer"
                            >
                              Try Again
                            </button>
                          </div>
                        </div>
                      )}

                    {/* Loading skeleton when initial catalog is still loading */}
                    {catalogLoading && destinationSuggestions.length === 0 && (
                      <div className="p-3 space-y-2">
                        {[1, 2, 3].map((idx) => (
                          <div
                            key={idx}
                            className="h-11 rounded-xl skeleton-shimmer"
                          />
                        ))}
                      </div>
                    )}

                    {/* Suggestions list */}
                    {destinationSuggestions.length > 0 && (
                      <div className="max-h-[260px] sm:max-h-[310px] overflow-y-auto overscroll-contain divide-y divide-slate-100 p-1.5">
                        {destinationSuggestions.map((item, idx) => {
                          const isHighlighted = idx === highlightedIndex;
                          return (
                            <button
                              key={item.id}
                              id={`${destListboxId}-opt-${idx}`}
                              type="button"
                              role="option"
                              aria-selected={isHighlighted}
                              onMouseEnter={() => setHighlightedIndex(idx)}
                              onClick={() =>
                                handleSelectDestinationSuggestion(item)
                              }
                              className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer min-h-[48px] ${
                                isHighlighted
                                  ? "bg-[#EAF6FC] text-[#082B50]"
                                  : "hover:bg-[#F8FAFC] text-[#10264A]"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                {renderSuggestionIcon(item.kind)}
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs sm:text-sm font-bold text-[#082B50] truncate">
                                    {item.label}
                                  </p>
                                  <p className="text-[11px] text-slate-500 font-medium truncate">
                                    {item.sublabel}
                                  </p>
                                </div>
                              </div>
                              <ArrowUpRight
                                className="w-3.5 h-3.5 text-slate-400 shrink-0"
                                aria-hidden="true"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Empty state when typed query matches 0 items */}
                    {!catalogLoading &&
                      !isFetchingSuggestions &&
                      !suggestionError &&
                      !catalogError &&
                      destination.trim().length > 0 &&
                      destinationSuggestions.length === 0 && (
                        <div className="p-4 text-center space-y-2.5">
                          <p className="text-xs font-bold text-[#082B50]">
                            No published packages match &ldquo;{destination.trim()}&rdquo;
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Try one of our active destinations:
                          </p>
                          <div className="flex flex-wrap items-center justify-center gap-1.5">
                            {effectiveCatalog.destinations.map((d) => (
                              <button
                                key={d.slug}
                                type="button"
                                onClick={() => {
                                  setDestination(d.name);
                                  setOpenDropdown(null);
                                }}
                                className="px-2.5 py-1 rounded-full bg-[#EAF6FC] hover:bg-[#082B50] text-[#082B50] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                {d.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                )}
              </div>

              {/* =============================================================
                  2. TRAVEL LOCATION (CITY) FIELD
                 ============================================================= */}
              <div className="relative lg:col-span-3 lg:px-2.5 lg:border-r lg:border-[#E5EAF1]">
                <div
                  className={`flex items-center gap-2.5 sm:gap-3 px-3.5 py-2.5 rounded-xl sm:rounded-2xl border transition-all min-h-[56px] ${
                    openDropdown === "location"
                      ? "bg-white border-[#082B50] ring-2 ring-[#082B50]/15 shadow-xs"
                      : "bg-[#F8FAFC] lg:bg-transparent border-[#DCEAF3] lg:border-transparent hover:bg-[#F8FAFC] hover:border-[#DCEAF3]"
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#EAF6FC] border border-[#DCEAF3]/80 flex items-center justify-center shrink-0 text-[#F15A24]">
                    <Navigation
                      className="w-4 h-4 stroke-[2.2]"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor={locInputId}
                      className="block text-[11px] font-extrabold uppercase tracking-wider text-[#082B50] leading-tight mb-0.5 cursor-pointer"
                    >
                      Travel Location
                    </label>
                    <input
                      ref={locInputRef}
                      id={locInputId}
                      name="location"
                      type="text"
                      role="combobox"
                      aria-expanded={openDropdown === "location"}
                      aria-controls={locListboxId}
                      aria-autocomplete="list"
                      aria-activedescendant={
                        openDropdown === "location" &&
                        highlightedIndex >= 0 &&
                        locationSuggestions[highlightedIndex]
                          ? `${locListboxId}-opt-${highlightedIndex}`
                          : undefined
                      }
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="search"
                      placeholder={dynamicLocationPlaceholder}
                      value={location}
                      onFocus={() => {
                        setOpenDropdown("location");
                        setHighlightedIndex(-1);
                      }}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        setOpenDropdown("location");
                        setHighlightedIndex(0);
                      }}
                      onKeyDown={handleLocationKeyDown}
                      className="w-full bg-transparent text-base sm:text-sm font-bold text-[#10264A] placeholder:text-slate-400 placeholder:font-medium focus:outline-none truncate"
                    />
                  </div>

                  {openDropdown === "location" &&
                  (isFetchingSuggestions || catalogLoading) ? (
                    <Loader2
                      className="w-4 h-4 text-[#F15A24] animate-spin shrink-0"
                      aria-hidden="true"
                    />
                  ) : location ? (
                    <button
                      type="button"
                      onClick={() => {
                        setLocation("");
                        setHighlightedIndex(-1);
                        locInputRef.current?.focus();
                      }}
                      aria-label="Clear travel location"
                      className="w-7 h-7 rounded-full hover:bg-slate-200/70 text-slate-400 hover:text-[#082B50] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        if (openDropdown === "location") {
                          setOpenDropdown(null);
                        } else {
                          setOpenDropdown("location");
                          locInputRef.current?.focus();
                        }
                      }}
                      aria-label="Toggle city suggestions"
                      className="w-7 h-7 rounded-full text-slate-400 hover:text-[#082B50] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          openDropdown === "location"
                            ? "rotate-180 text-[#F15A24]"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                {/* Location Dropdown Panel */}
                {openDropdown === "location" && (
                  <div
                    id={locListboxId}
                    role="listbox"
                    aria-label="Available travel city suggestions"
                    className="mt-2 sm:mt-0 sm:absolute sm:left-0 sm:right-0 lg:left-2.5 lg:right-auto sm:top-[calc(100%+10px)] w-full lg:min-w-[320px] max-w-full bg-white rounded-2xl border border-[#DCEAF3] shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="px-3.5 py-2 bg-[#F8FAFC] border-b border-[#E5EAF1] flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#082B50] truncate">
                        {matchedDestinationScope
                          ? `Cities in ${matchedDestinationScope.name}`
                          : "Available Cities & Pickup Hubs"}
                      </span>
                      {(isFetchingSuggestions || catalogLoading) && (
                        <Loader2
                          className="w-3.5 h-3.5 text-[#F15A24] animate-spin shrink-0"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    {catalogLoading && locationSuggestions.length === 0 && (
                      <div className="p-3 space-y-2">
                        {[1, 2, 3].map((idx) => (
                          <div
                            key={idx}
                            className="h-11 rounded-xl skeleton-shimmer"
                          />
                        ))}
                      </div>
                    )}

                    {locationSuggestions.length > 0 && (
                      <div className="max-h-[250px] sm:max-h-[290px] overflow-y-auto overscroll-contain divide-y divide-slate-100 p-1.5">
                        {locationSuggestions.map((item, idx) => {
                          const isHighlighted = idx === highlightedIndex;
                          const isSelected =
                            location.trim().toLowerCase() ===
                            item.value.toLowerCase();
                          return (
                            <button
                              key={item.id}
                              id={`${locListboxId}-opt-${idx}`}
                              type="button"
                              role="option"
                              aria-selected={isSelected || isHighlighted}
                              onMouseEnter={() => setHighlightedIndex(idx)}
                              onClick={() =>
                                handleSelectLocationSuggestion(item)
                              }
                              className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer min-h-[48px] ${
                                isHighlighted || isSelected
                                  ? "bg-[#EAF6FC] text-[#082B50]"
                                  : "hover:bg-[#F8FAFC] text-[#10264A]"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                {renderSuggestionIcon("city")}
                                <div className="min-w-0 flex-1">
                                  <p className="text-xs sm:text-sm font-bold text-[#082B50] truncate">
                                    {item.label}
                                  </p>
                                  <p className="text-[11px] text-slate-500 font-medium truncate">
                                    {item.sublabel}
                                  </p>
                                </div>
                              </div>
                              {isSelected && (
                                <Check
                                  className="w-4 h-4 text-[#F15A24] shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {!catalogLoading &&
                      !isFetchingSuggestions &&
                      locationSuggestions.length === 0 && (
                        <div className="p-4 text-center space-y-2">
                          <p className="text-xs font-bold text-[#082B50]">
                            No matching cities found
                            {matchedDestinationScope
                              ? ` in ${matchedDestinationScope.name}`
                              : ""}
                          </p>
                          {matchedDestinationScope && (
                            <button
                              type="button"
                              onClick={() => {
                                setDestination("");
                                locInputRef.current?.focus();
                              }}
                              className="text-xs font-bold text-[#F15A24] hover:underline cursor-pointer"
                            >
                              Search across all destinations
                            </button>
                          )}
                        </div>
                      )}
                  </div>
                )}
              </div>

              {/* =============================================================
                  3. PACKAGE CATEGORY FIELD (STRICTLY ACTUAL DB CATEGORIES)
                 ============================================================= */}
              <div className="relative lg:col-span-3 lg:px-2.5">
                {category !== "all" && (
                  <input type="hidden" name="category" value={category} />
                )}

                <div
                  className={`flex items-center gap-2.5 sm:gap-3 px-3.5 py-2.5 rounded-xl sm:rounded-2xl border transition-all min-h-[56px] ${
                    openDropdown === "category"
                      ? "bg-white border-[#082B50] ring-2 ring-[#082B50]/15 shadow-xs"
                      : "bg-[#F8FAFC] lg:bg-transparent border-[#DCEAF3] lg:border-transparent hover:bg-[#F8FAFC] hover:border-[#DCEAF3]"
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#EAF6FC] border border-[#DCEAF3]/80 flex items-center justify-center shrink-0 text-[#F15A24]">
                    <Sparkles
                      className="w-4 h-4 stroke-[2.2]"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor={catBtnId}
                      onClick={() => catBtnRef.current?.click()}
                      className="block text-[11px] font-extrabold uppercase tracking-wider text-[#082B50] leading-tight mb-0.5 cursor-pointer"
                    >
                      Package Category
                    </label>
                    <button
                      ref={catBtnRef}
                      id={catBtnId}
                      type="button"
                      aria-expanded={openDropdown === "category"}
                      aria-controls={catListboxId}
                      onClick={() => {
                        if (openDropdown === "category") {
                          setOpenDropdown(null);
                          setHighlightedIndex(-1);
                        } else {
                          const idx = Math.max(
                            0,
                            categoryOptions.findIndex(
                              (o) =>
                                o.value.toLowerCase() === category.toLowerCase()
                            )
                          );
                          setOpenDropdown("category");
                          setHighlightedIndex(idx);
                        }
                      }}
                      onKeyDown={handleCategoryKeyDown}
                      className="w-full text-left bg-transparent text-base sm:text-sm font-bold focus:outline-none focus-visible:underline cursor-pointer truncate"
                    >
                      <span
                        className={
                          category === "all"
                            ? "text-slate-500 font-semibold"
                            : "text-[#10264A]"
                        }
                      >
                        {selectedCategoryLabel}
                      </span>
                    </button>
                  </div>

                  {category !== "all" ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCategory("all");
                      }}
                      aria-label="Clear package category"
                      className="w-7 h-7 rounded-full hover:bg-slate-200/70 text-slate-400 hover:text-[#082B50] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => catBtnRef.current?.click()}
                      aria-label="Toggle package categories"
                      className="w-7 h-7 rounded-full text-slate-400 hover:text-[#082B50] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          openDropdown === "category"
                            ? "rotate-180 text-[#F15A24]"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                {/* Category Dropdown Listbox */}
                {openDropdown === "category" && (
                  <div
                    id={catListboxId}
                    role="listbox"
                    aria-label="Available package categories"
                    onKeyDown={handleCategoryKeyDown}
                    className="mt-2 sm:mt-0 sm:absolute sm:left-0 sm:right-0 lg:left-2.5 lg:right-auto sm:top-[calc(100%+10px)] w-full lg:min-w-[280px] max-w-full bg-white rounded-2xl border border-[#DCEAF3] shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="px-3.5 py-2 bg-[#F8FAFC] border-b border-[#E5EAF1] flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#082B50]">
                        Select Travel Theme
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        Published Only
                      </span>
                    </div>

                    <div className="max-h-[250px] sm:max-h-[290px] overflow-y-auto overscroll-contain p-1.5 space-y-0.5">
                      {categoryOptions.map((opt, idx) => {
                        const isSelected =
                          category.toLowerCase() === opt.value.toLowerCase();
                        const isHighlighted = idx === highlightedIndex;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onClick={() => handleSelectCategoryOption(opt.value)}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-xs sm:text-sm font-bold transition-colors cursor-pointer min-h-[44px] ${
                              isSelected
                                ? "bg-[#082B50] text-white"
                                : isHighlighted
                                  ? "bg-[#EAF6FC] text-[#082B50]"
                                  : "text-[#10264A] hover:bg-[#F8FAFC]"
                            }`}
                          >
                            <span className="truncate">{opt.label}</span>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                                isSelected
                                  ? "bg-[#F15A24] text-white"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {opt.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* =============================================================
                  4. SEARCH CTA & DESKTOP CLEAR ACTION
                 ============================================================= */}
              <div className="lg:col-span-2 lg:pl-2 flex items-center gap-2">
                {hasAnyFilter && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    title="Clear all search filters"
                    aria-label="Clear all search filters"
                    className="hidden lg:inline-flex w-11 h-[54px] rounded-2xl border border-[#DCEAF3] bg-[#F8FAFC] hover:bg-[#EAF6FC] text-[#082B50] hover:text-[#F15A24] items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082B50]"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isNavigating}
                  className="w-full min-h-[52px] sm:min-h-[56px] lg:min-h-[54px] px-5 rounded-xl sm:rounded-2xl bg-[#F15A24] hover:bg-[#d94815] active:scale-[0.98] disabled:opacity-75 text-white font-extrabold text-sm sm:text-[15px] shadow-md shadow-[#F15A24]/25 hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#082B50]"
                >
                  {isNavigating ? (
                    <>
                      <Loader2
                        className="w-4 h-4 animate-spin shrink-0"
                        aria-hidden="true"
                      />
                      <span>Searching...</span>
                    </>
                  ) : (
                    <>
                      <Search
                        className="w-4 h-4 stroke-[2.5] shrink-0"
                        aria-hidden="true"
                      />
                      <span>Search</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Popular Quick-Discovery Pills (Strictly Derived from Real Published Records) */}
            {quickSearchChips.length > 0 && (
              <div className="mt-3 pt-2.5 border-t border-[#E5EAF1]/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 shrink-0 pl-0.5">
                  Popular:
                </span>
                {quickSearchChips.map((chip) => {
                  const isActive =
                    (chip.kind === "destination" &&
                      destination.trim().toLowerCase() ===
                        chip.value.toLowerCase()) ||
                    (chip.kind === "city" &&
                      location.trim().toLowerCase() ===
                        chip.value.toLowerCase()) ||
                    (chip.kind === "category" &&
                      category.toLowerCase() === chip.value.toLowerCase());

                  return (
                    <button
                      key={`${chip.kind}-${chip.value}`}
                      type="button"
                      onClick={() => {
                        if (chip.kind === "destination") {
                          navigateToResults({
                            destination: chip.value,
                            location: "",
                            category: "all",
                          });
                        } else if (chip.kind === "city") {
                          navigateToResults({
                            destination: "",
                            location: chip.value,
                            category: "all",
                          });
                        } else {
                          navigateToResults({
                            destination: "",
                            location: "",
                            category: chip.value,
                          });
                        }
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer active:scale-95 min-h-[30px] ${
                        isActive
                          ? "bg-[#082B50] text-white border-[#082B50]"
                          : "bg-[#F8FAFC] hover:bg-[#EAF6FC] text-[#082B50] hover:text-[#F15A24] border-[#DCEAF3]"
                      }`}
                    >
                      {chip.kind === "destination" && (
                        <MapPin
                          className="w-3 h-3 text-[#F15A24] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {chip.kind === "city" && (
                        <Navigation
                          className="w-2.5 h-2.5 text-[#F15A24] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      {chip.kind === "category" && (
                        <Sparkles
                          className="w-2.5 h-2.5 text-[#F15A24] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{chip.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </search>
      </div>
    </section>
  );
}
