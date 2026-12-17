import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { fetchPublishedCatalog } from "../services/tourCatalogService";
import { MobileDestination, MobileTour } from "../types/tour";

interface CatalogContextValue {
  tours: MobileTour[];
  destinations: MobileDestination[];
  categories: Array<{ name: string; count: number }>;
  isLoading: boolean;
  isRefreshing: boolean;
  refreshCatalog: () => Promise<void>;
  getTourBySlugOrId: (slugOrId: string) => MobileTour | undefined;
  getDestinationBySlugOrState: (key: string) => MobileDestination | undefined;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [tours, setTours] = useState<MobileTour[]>([]);
  const [destinations, setDestinations] = useState<MobileDestination[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const loadCatalog = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const result = await fetchPublishedCatalog();
      setTours(result.tours);
      setDestinations(result.destinations);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog(false);
  }, [loadCatalog]);

  const refreshCatalog = useCallback(async () => {
    await loadCatalog(true);
  }, [loadCatalog]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tour of tours) {
      const cat = (tour.category || "").trim();
      if (!cat) continue;
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [tours]);

  const getTourBySlugOrId = useCallback(
    (slugOrId: string) => {
      const clean = slugOrId.trim().toLowerCase();
      return tours.find(
        (t) =>
          t.id.toLowerCase() === clean || t.slug.toLowerCase() === clean
      );
    },
    [tours]
  );

  const getDestinationBySlugOrState = useCallback(
    (key: string) => {
      const clean = key.trim().toLowerCase();
      return destinations.find(
        (d) =>
          d.slug.toLowerCase() === clean ||
          d.state.toLowerCase() === clean ||
          d.name.toLowerCase() === clean ||
          (clean.includes("kashmir") && d.state.toLowerCase().includes("kashmir"))
      );
    },
    [destinations]
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      tours,
      destinations,
      categories,
      isLoading,
      isRefreshing,
      refreshCatalog,
      getTourBySlugOrId,
      getDestinationBySlugOrState,
    }),
    [
      tours,
      destinations,
      categories,
      isLoading,
      isRefreshing,
      refreshCatalog,
      getTourBySlugOrId,
      getDestinationBySlugOrState,
    ]
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error("useCatalog must be used inside <CatalogProvider>.");
  }
  return ctx;
}
