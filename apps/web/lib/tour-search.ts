import { Tour } from "@/types/tour";
import { Destination } from "@/types/destination";

export interface SearchDestinationOption {
  name: string;
  state: string;
  slug: string;
  tourCount: number;
  cities: string[];
}

export interface SearchCityOption {
  name: string;
  state: string;
  destinationName: string;
  tourCount: number;
  isPickupHub: boolean;
}

export interface SearchCategoryOption {
  name: string;
  tourCount: number;
}

export interface SearchTourSummary {
  id: string;
  name: string;
  slug: string;
  state: string;
  destinationName: string;
  category: string;
  days: number;
  nights: number;
  price: number;
  discounted_price: number | null;
  cover_image: string | null;
  cities: string[];
  pickupCities: string[];
  route: string | null;
  pickup_location: string | null;
}

export interface SearchCatalogIndex {
  destinations: SearchDestinationOption[];
  cities: SearchCityOption[];
  categories: SearchCategoryOption[];
  tours: SearchTourSummary[];
}

export type SuggestionKind = "destination" | "city" | "package" | "category";

export interface AutocompleteSuggestion {
  id: string;
  kind: SuggestionKind;
  label: string;
  sublabel: string;
  value: string;
  state?: string;
  category?: string;
  slug?: string;
  tourCount?: number;
  days?: number;
  nights?: number;
}

const EXCLUDED_TEST_SLUGS = new Set(["tester", "test", "sample"]);

const NON_CITY_WORDS = new Set([
  "arrival",
  "arrive",
  "departure",
  "depart",
  "welcome",
  "local",
  "sightseeing",
  "tour",
  "tours",
  "package",
  "packages",
  "excursion",
  "day",
  "days",
  "night",
  "nights",
  "trip",
  "transfer",
  "transfers",
  "morning",
  "evening",
  "afternoon",
  "leisure",
  "full",
  "half",
  "direct",
  "scenic",
  "mountain",
  "highway",
  "airport",
  "international",
  "railway",
  "station",
  "junction",
  "houseboat",
  "experience",
  "overnight",
  "stay",
  "stays",
  "drop",
  "pickup",
  "pick",
  "travel",
  "return",
  "back",
  "via",
  "offbeat",
  "untouched",
  "meadow",
  "gold",
  "flowers",
  "shepherds",
  "milk",
  "valley",
  "paradise",
  "winter",
  "wonderland",
  "complete",
  "grand",
  "discovery",
  "golden",
  "triangle",
  "heritage",
  "temple",
  "temples",
  "art",
  "arts",
  "craft",
  "crafts",
  "artisan",
  "village",
  "villages",
  "handloom",
  "textile",
  "weaving",
  "tribal",
  "culture",
  "cultural",
  "nature",
  "wildlife",
  "wetland",
  "wetlands",
  "coastal",
  "serene",
  "waters",
  "hill",
  "hills",
  "gondola",
  "ride",
  "rides",
  "shikara",
  "dal",
  "lake",
  "tawi",
  "snow",
  "explore",
  "exploring",
  "city",
  "pink",
  "blue",
  "sun",
  "holy",
  "royal",
  "fort",
  "forts",
  "palace",
  "palaces",
  "state",
  "india",
  "hotel",
  "resort",
  "check",
  "checkin",
  "checkout",
  "journey",
  "drive",
  "ascent",
  "corridor",
  "tunnel",
  "banihal",
  "caves",
  "cave",
  "waterfalls",
  "waterfall",
  "falls",
  "double",
  "decker",
  "living",
  "root",
  "roots",
  "bridge",
  "trek",
  "crystal",
  "river",
  "canyons",
  "garden",
  "gardens",
  "tea",
  "plantations",
  "spice",
  "sanctuary",
  "private",
  "cruise",
  "memories",
  "onward",
]);

export function isGenuinePublishedTour(tour: Partial<Tour> | null | undefined): tour is Tour {
  if (!tour || tour.status !== "published") return false;
  const slug = (tour.slug || "").trim().toLowerCase();
  const name = (tour.name || "").trim().toLowerCase();
  if (!slug || !name) return false;
  if (EXCLUDED_TEST_SLUGS.has(slug) || EXCLUDED_TEST_SLUGS.has(name)) return false;
  return true;
}

function toTitleWord(word: string): string {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function extractHubCitiesFromLocationField(rawLocation?: string | null): string[] {
  if (!rawLocation) return [];
  const cleaned = rawLocation.replace(/\([^)]*\)/g, " ");
  const segments = cleaned.split(/[/,&|]+/);
  const result: string[] = [];

  for (const segment of segments) {
    const words = segment
      .trim()
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z]/g, ""))
      .filter(Boolean);

    if (words.length === 0) continue;
    const candidate = words[0];
    if (candidate.length >= 3 && !NON_CITY_WORDS.has(candidate.toLowerCase())) {
      const formatted = toTitleWord(candidate);
      if (!result.some((c) => c.toLowerCase() === formatted.toLowerCase())) {
        result.push(formatted);
      }
    }
  }

  return result;
}

function extractCitiesFromRouteString(route?: string | null): string[] {
  if (!route) return [];
  const stops = route.split(/[→\->,|/]+/);
  const cities: string[] = [];

  for (const stop of stops) {
    const cleaned = stop.replace(/\([^)]*\)/g, " ").trim();
    if (!cleaned) continue;
    const tokens = cleaned
      .split(/\s+/)
      .map((t) => t.replace(/[^a-zA-Z]/g, ""))
      .filter((t) => t.length >= 3 && !NON_CITY_WORDS.has(t.toLowerCase()));

    if (tokens.length === 1) {
      const formatted = toTitleWord(tokens[0]);
      if (!cities.some((c) => c.toLowerCase() === formatted.toLowerCase())) {
        cities.push(formatted);
      }
    } else if (tokens.length === 2) {
      const joined = tokens.map(toTitleWord).join(" ");
      if (!cities.some((c) => c.toLowerCase() === joined.toLowerCase())) {
        cities.push(joined);
      }
    }
  }

  return cities;
}

export function extractCitiesFromTour(tour: Partial<Tour>): {
  cities: string[];
  pickupCities: string[];
} {
  const cityMap = new Map<string, string>();
  const pickupMap = new Map<string, string>();

  const addCity = (city: string, isPickup = false) => {
    const clean = city.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (NON_CITY_WORDS.has(key)) return;
    if (!cityMap.has(key)) {
      cityMap.set(key, clean);
    }
    if (isPickup && !pickupMap.has(key)) {
      pickupMap.set(key, clean);
    }
  };

  for (const c of extractHubCitiesFromLocationField(tour.pickup_location)) {
    addCity(c, true);
  }
  for (const c of extractHubCitiesFromLocationField(tour.drop_location)) {
    addCity(c, false);
  }
  for (const c of extractCitiesFromRouteString(tour.route)) {
    addCity(c, false);
  }

  // Also check explicit "Route: X → Y → Z" embedded in tour.description
  if (tour.description) {
    const routeMatch = tour.description.match(/Route:\s*([^\n.]+)/i);
    if (routeMatch && routeMatch[1]) {
      for (const c of extractCitiesFromRouteString(routeMatch[1])) {
        addCity(c, false);
      }
    }
  }

  // Extract cities from itinerary day titles
  if (Array.isArray(tour.itinerary)) {
    for (const day of tour.itinerary) {
      const rawTitle = (day?.title || "").replace(/\([^)]*\)/g, " ");
      const chunks = rawTitle.split(/[-–—,&/|]+|\b(?:to|in|from|via|and|at)\b/i);
      for (const chunk of chunks) {
        const tokens = chunk
          .trim()
          .split(/\s+/)
          .map((t) => t.replace(/[^a-zA-Z]/g, ""))
          .filter((t) => t.length >= 4 && !NON_CITY_WORDS.has(t.toLowerCase()));

        if (tokens.length === 1) {
          addCity(toTitleWord(tokens[0]), false);
        }
      }
    }
  }

  return {
    cities: Array.from(cityMap.values()),
    pickupCities: Array.from(pickupMap.values()),
  };
}

export function resolveTourDestinationMeta(tour: Partial<Tour>): {
  destinationName: string;
  stateName: string;
  slug: string;
} {
  const rawState = (tour.state || tour.destination?.state || "").trim();
  const rawDestName = (tour.destination?.name || "").trim();
  const rawDestSlug = (tour.destination?.slug || "").trim();

  const stateName = rawState || rawDestName || "India";
  const destinationName = rawDestName || rawState || "India";
  const slug =
    rawDestSlug ||
    destinationName
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

  return { destinationName, stateName, slug };
}

export function buildSearchCatalogIndex(
  rawTours: Tour[],
  rawDestinations: Partial<Destination>[] = []
): SearchCatalogIndex {
  const publishedTours = rawTours.filter(isGenuinePublishedTour);

  const destMap = new Map<
    string,
    {
      name: string;
      state: string;
      slug: string;
      tourIds: Set<string>;
      cities: Set<string>;
    }
  >();

  const cityMap = new Map<
    string,
    {
      name: string;
      state: string;
      destinationName: string;
      tourIds: Set<string>;
      isPickupHub: boolean;
    }
  >();

  const categoryMap = new Map<string, { name: string; tourCount: number }>();
  const tourSummaries: SearchTourSummary[] = [];

  // Seed published destinations first so official destination slugs/names are preserved
  for (const d of rawDestinations) {
    if (!d || d.status !== "published" || !d.name) continue;
    const key = (d.state || d.name).trim().toLowerCase();
    if (!destMap.has(key)) {
      destMap.set(key, {
        name: d.name.trim(),
        state: (d.state || d.name).trim(),
        slug: (d.slug || d.name.toLowerCase().replace(/\s+/g, "-")).trim(),
        tourIds: new Set<string>(),
        cities: new Set<string>(),
      });
    }
  }

  for (const tour of publishedTours) {
    const { destinationName, stateName, slug } = resolveTourDestinationMeta(tour);
    const destKey = stateName.toLowerCase();

    let destEntry = destMap.get(destKey);
    if (!destEntry) {
      destEntry = {
        name: destinationName,
        state: stateName,
        slug,
        tourIds: new Set<string>(),
        cities: new Set<string>(),
      };
      destMap.set(destKey, destEntry);
    }
    destEntry.tourIds.add(tour.id);

    const { cities, pickupCities } = extractCitiesFromTour(tour);
    const pickupSet = new Set(pickupCities.map((c) => c.toLowerCase()));

    for (const city of cities) {
      destEntry.cities.add(city);
      const cityKey = city.toLowerCase();
      // Exclude state name itself from city list (e.g. "Odisha", "Kashmir", "Rajasthan")
      if (
        cityKey === stateName.toLowerCase() ||
        cityKey === destinationName.toLowerCase() ||
        cityKey === "kashmir" ||
        cityKey === "odisha" ||
        cityKey === "odissa" ||
        cityKey === "rajasthan" ||
        cityKey === "himachal" ||
        cityKey === "meghalaya" ||
        cityKey === "kerala"
      ) {
        continue;
      }

      const existingCity = cityMap.get(cityKey);
      if (existingCity) {
        existingCity.tourIds.add(tour.id);
        if (pickupSet.has(cityKey)) {
          existingCity.isPickupHub = true;
        }
      } else {
        cityMap.set(cityKey, {
          name: city,
          state: stateName,
          destinationName,
          tourIds: new Set<string>([tour.id]),
          isPickupHub: pickupSet.has(cityKey),
        });
      }
    }

    const cat = (tour.category || "").trim();
    if (cat) {
      const catKey = cat.toLowerCase();
      const existingCat = categoryMap.get(catKey);
      if (existingCat) {
        existingCat.tourCount += 1;
      } else {
        categoryMap.set(catKey, { name: cat, tourCount: 1 });
      }
    }

    tourSummaries.push({
      id: tour.id,
      name: tour.name,
      slug: tour.slug,
      state: stateName,
      destinationName,
      category: cat,
      days: tour.days,
      nights: tour.nights,
      price: tour.price,
      discounted_price: tour.discounted_price,
      cover_image: tour.cover_image,
      cities,
      pickupCities,
      route: tour.route || null,
      pickup_location: tour.pickup_location || null,
    });
  }

  // Only include destinations that have at least 1 published tour (or are published in destinations table with tours)
  const destinations: SearchDestinationOption[] = Array.from(destMap.values())
    .filter((d) => d.tourIds.size > 0)
    .map((d) => ({
      name: d.name,
      state: d.state,
      slug: d.slug,
      tourCount: d.tourIds.size,
      cities: Array.from(d.cities),
    }))
    .sort((a, b) => b.tourCount - a.tourCount || a.name.localeCompare(b.name));

  const cities: SearchCityOption[] = Array.from(cityMap.values())
    .map((c) => ({
      name: c.name,
      state: c.state,
      destinationName: c.destinationName,
      tourCount: c.tourIds.size,
      isPickupHub: c.isPickupHub,
    }))
    .sort((a, b) => {
      if (a.isPickupHub !== b.isPickupHub) return a.isPickupHub ? -1 : 1;
      if (b.tourCount !== a.tourCount) return b.tourCount - a.tourCount;
      return a.name.localeCompare(b.name);
    });

  const categories: SearchCategoryOption[] = Array.from(categoryMap.values()).sort(
    (a, b) => b.tourCount - a.tourCount || a.name.localeCompare(b.name)
  );

  return {
    destinations,
    cities,
    categories,
    tours: tourSummaries,
  };
}

/**
 * Checks whether a destination/state query corresponds to one of the destination filter keys
 * when searching for an entire state/region (not a specific city or specific tour name).
 */
export function resolveWholeDestinationKey(
  rawQuery: string
): string | null {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return null;

  if (
    q === "kashmir" ||
    q === "jammu & kashmir" ||
    q === "jammu and kashmir" ||
    q === "jammu-and-kashmir" ||
    q === "j&k"
  ) {
    return "kashmir";
  }

  if (q === "odisha" || q === "odissa" || q === "orissa") {
    return "odisha";
  }

  if (q === "rajasthan") {
    return "rajasthan";
  }

  if (
    q === "himachal" ||
    q === "himachal pradesh" ||
    q === "himachal-pradesh"
  ) {
    return "himachal pradesh";
  }

  if (q === "meghalaya") {
    return "meghalaya";
  }

  return null;
}

function buildTourSearchHaystack(tour: Partial<Tour>): string {
  const parts: string[] = [
    tour.name || "",
    tour.slug ? tour.slug.replace(/-/g, " ") : "",
    tour.state || "",
    tour.destination?.name || "",
    tour.destination?.state || "",
    tour.category || "",
    tour.tour_type || "",
    tour.route || "",
    tour.pickup_location || "",
    tour.drop_location || "",
    tour.short_description || "",
    tour.description || "",
    tour.meta_keywords || "",
  ];

  if (Array.isArray(tour.highlights)) {
    parts.push(...tour.highlights);
  }

  if (Array.isArray(tour.itinerary)) {
    for (const day of tour.itinerary) {
      if (day?.title) parts.push(day.title);
      if (day?.description) parts.push(day.description);
      if (day?.activities) parts.push(day.activities);
    }
  }

  // Handle Odisha spelling variants seamlessly
  const joined = parts.join(" ").toLowerCase();
  if (joined.includes("odisha")) {
    return `${joined} odissa orissa`;
  }
  return joined;
}

export function matchesTourQuery(tour: Partial<Tour>, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const haystack = buildTourSearchHaystack(tour);
  if (haystack.includes(q)) return true;

  // Support multi-word queries where all significant tokens match (e.g. "Kashmir Winter" or "Odisha Puri")
  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  if (tokens.length > 1) {
    return tokens.every((token) => haystack.includes(token));
  }

  return false;
}

export function matchesTourLocation(tour: Partial<Tour>, rawLocation: string): boolean {
  const loc = rawLocation.trim().toLowerCase();
  if (!loc) return true;

  const { cities, pickupCities } = extractCitiesFromTour(tour);
  if (
    cities.some((c) => c.toLowerCase().includes(loc)) ||
    pickupCities.some((c) => c.toLowerCase().includes(loc))
  ) {
    return true;
  }

  const locationFields = [
    tour.pickup_location || "",
    tour.drop_location || "",
    tour.route || "",
    tour.name || "",
    tour.short_description || "",
    tour.description || "",
    ...(Array.isArray(tour.itinerary)
      ? tour.itinerary.map((d) => `${d?.title || ""} ${d?.description || ""}`)
      : []),
  ]
    .join(" ")
    .toLowerCase();

  return locationFields.includes(loc);
}

export function matchesDestinationScope(
  itemStateOrDest: string,
  destinationQuery: string
): boolean {
  const dq = destinationQuery.trim().toLowerCase();
  if (!dq) return true;
  const target = itemStateOrDest.trim().toLowerCase();
  if (target.includes(dq) || dq.includes(target)) return true;
  if (
    (dq === "odissa" || dq === "orissa" || dq === "odisha") &&
    target.includes("odisha")
  ) {
    return true;
  }
  if (dq.includes("kashmir") && target.includes("kashmir")) {
    return true;
  }
  return false;
}

// ============================================================================
// Client-side Deduplicated & Cached Supabase API Search Helper
// ============================================================================
const clientSearchCache = new Map<string, Tour[]>();
const clientInFlightRequests = new Map<string, Promise<Tour[]>>();

export function getCachedToursForQuery(query: string): Tour[] | undefined {
  return clientSearchCache.get(query.trim().toLowerCase());
}

export async function searchPublishedToursClient(
  rawQuery: string,
  externalSignal?: AbortSignal
): Promise<Tour[]> {
  const key = rawQuery.trim().toLowerCase();

  if (clientSearchCache.has(key)) {
    return clientSearchCache.get(key)!;
  }

  // Deduplicate concurrent identical search requests
  if (clientInFlightRequests.has(key) && !externalSignal) {
    return clientInFlightRequests.get(key)!;
  }

  const params = new URLSearchParams();
  params.set("limit", "50");
  if (key) {
    params.set("search", rawQuery.trim());
  }

  const requestPromise = fetch(`/api/tours?${params.toString()}`, {
    method: "GET",
    signal: externalSignal,
    headers: { Accept: "application/json" },
  })
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`Unable to fetch search results (${res.status})`);
      }
      const json = await res.json();
      if (!json.success || !Array.isArray(json.data)) {
        throw new Error(json.error || "Unable to load tour suggestions");
      }
      const valid = (json.data as Tour[]).filter(isGenuinePublishedTour);
      clientSearchCache.set(key, valid);
      return valid;
    })
    .finally(() => {
      clientInFlightRequests.delete(key);
    });

  if (!externalSignal) {
    clientInFlightRequests.set(key, requestPromise);
  }

  return requestPromise;
}
