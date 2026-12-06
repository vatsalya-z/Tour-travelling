import { Tour } from "@/types/tour";
import {
  ClusterFaqItem,
  DestinationClusterGroup,
  ResolvedSeoCluster,
  SeoClusterRecord,
} from "@/types/cluster";
import { DEFAULT_TOURS } from "@/lib/tour-default-data";
import { getSupabaseApiClient } from "@/lib/supabase/api";
import { ALL_KASHMIR_INTERNAL_LINKS } from "@/data/seo/kashmirInternalLinks";
import { getInternalLinkSectionsForDestination } from "@/data/seo/destinationInternalLinks";

async function getPublishedToursForClusters(): Promise<Tour[]> {
  try {
    const { client } = getSupabaseApiClient();
    if (client) {
      const { data, error } = await client
        .from("tours")
        .select("*, destination:destinations(*)")
        .eq("status", "published")
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        return data.map((raw) => ({
          ...raw,
          gallery_images: Array.isArray(raw.gallery_images) ? raw.gallery_images : [],
          highlights: Array.isArray(raw.highlights) ? raw.highlights : [],
          itinerary: Array.isArray(raw.itinerary) ? raw.itinerary : [],
          inclusions: Array.isArray(raw.inclusions) ? raw.inclusions : [],
          exclusions: Array.isArray(raw.exclusions) ? raw.exclusions : [],
          faqs: Array.isArray(raw.faqs) ? raw.faqs : [],
        })) as Tour[];
      }
    }
  } catch (err) {
    console.warn("[cluster-engine] Failed to query Supabase tours:", err);
  }
  return DEFAULT_TOURS.filter((t) => t.status === "published") as Tour[];
}

export function slugifyCluster(input: string): string {
  return (input || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const GENERIC_NON_CITY_WORDS = new Set([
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
  "railway",
  "station",
  "houseboat",
  "experience",
  "overnight",
  "stay",
  "drop",
  "pickup",
  "pick",
  "travel",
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
  "art",
  "craft",
  "artisan",
  "village",
  "handloom",
  "textile",
  "weaving",
  "tribal",
  "culture",
  "nature",
  "wildlife",
  "wetland",
  "coastal",
  "serene",
  "waters",
  "hill",
  "gondola",
  "ride",
  "shikara",
  "dal",
  "lake",
  "tawi",
  "snow",
  "explore",
  "exploring",
  "city",
  "state",
  "india",
]);

function normalizeTourDestination(tour: Tour): {
  destinationSlug: string;
  destinationName: string;
  stateName: string;
} | null {
  const rawState = (tour.state || tour.destination?.state || "").trim();
  const rawDest = (tour.destination?.name || "").trim();

  const combined = `${rawState} ${rawDest} ${tour.name}`.toLowerCase();

  if (combined.includes("kashmir")) {
    return {
      destinationSlug: "kashmir",
      destinationName: "Kashmir",
      stateName: rawState || "Jammu & Kashmir",
    };
  }
  if (combined.includes("odisha") || combined.includes("odissa") || combined.includes("orissa")) {
    return {
      destinationSlug: "odisha",
      destinationName: "Odisha",
      stateName: rawState || "Odisha",
    };
  }
  if (combined.includes("kerala")) {
    return {
      destinationSlug: "kerala",
      destinationName: "Kerala",
      stateName: rawState || "Kerala",
    };
  }
  if (combined.includes("rajasthan")) {
    return {
      destinationSlug: "rajasthan",
      destinationName: "Rajasthan",
      stateName: rawState || "Rajasthan",
    };
  }

  const fallbackName = rawDest || rawState;
  if (!fallbackName) return null;

  return {
    destinationSlug: slugifyCluster(fallbackName),
    destinationName: fallbackName,
    stateName: rawState || fallbackName,
  };
}

/**
 * Extracts explicit origin city from tour.pickup_location / tour.drop_location only.
 */
export function extractOriginCityFromTour(tour: Tour): string | null {
  const raw = (tour.pickup_location || "").trim();
  if (!raw) return null;

  // Handle e.g. "Srinagar Airport (SXR)", "Jammu Tawi Railway Station / Jammu Airport (IXJ)", "Bhubaneswar"
  const primarySegment = raw.split("/")[0].replace(/\([^)]*\)/g, "").trim();
  const words = primarySegment
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, ""))
    .filter(Boolean);

  if (words.length === 0) return null;
  const firstWord = words[0];
  if (firstWord.length < 3 || GENERIC_NON_CITY_WORDS.has(firstWord.toLowerCase())) {
    return null;
  }
  return firstWord.charAt(0).toUpperCase() + firstWord.slice(1);
}

/**
 * Extracts destination/itinerary cities strictly from tour.itinerary titles/locations.
 */
export function extractItineraryCitiesFromTour(tour: Tour): string[] {
  const found = new Map<string, string>();
  const itinerary = Array.isArray(tour.itinerary) ? tour.itinerary : [];

  for (const day of itinerary) {
    const rawText = `${day.title || ""} ${(day as unknown as { location?: string }).location || ""}`;
    // Remove parenthetical descriptions like "(Meadow of Gold)"
    const cleaned = rawText.replace(/\([^)]*\)/g, " ");
    // Split on common separators
    const chunks = cleaned.split(/[-–—,&/|]+|\b(?:to|in|from|via|and|at)\b/i);

    for (const chunk of chunks) {
      const tokens = chunk
        .trim()
        .split(/\s+/)
        .map((t) => t.replace(/[^a-zA-Z]/g, ""))
        .filter((t) => t.length >= 4 && !GENERIC_NON_CITY_WORDS.has(t.toLowerCase()));

      // Only accept single-word proper-case city/place tokens or clean 1-word places
      if (tokens.length === 1) {
        const token = tokens[0];
        const normalized = token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
        const slug = slugifyCluster(normalized);
        if (slug && !found.has(slug)) {
          found.set(slug, normalized);
        }
      }
    }
  }

  return Array.from(found.values());
}

function summarizePackageStats(tours: Tour[]) {
  const daysList = tours.map((t) => Number(t.days || 0)).filter((d) => d > 0);
  const nightsList = tours.map((t) => Number(t.nights || 0)).filter((n) => n >= 0);
  const prices = tours
    .map((t) => Number(t.discounted_price || t.price || 0))
    .filter((p) => p > 0);

  const minDays = daysList.length > 0 ? Math.min(...daysList) : null;
  const maxDays = daysList.length > 0 ? Math.max(...daysList) : null;
  const minNights = nightsList.length > 0 ? Math.min(...nightsList) : null;
  const maxNights = nightsList.length > 0 ? Math.max(...nightsList) : null;
  const minPrice = prices.length > 0 ? Math.min(...prices) : null;

  const suggestedDuration =
    minDays && maxDays
      ? minDays === maxDays
        ? `${minNights ?? Math.max(0, minDays - 1)} Nights / ${minDays} Days`
        : `${minDays} to ${maxDays} Days`
      : "Customizable Duration";

  const categories = Array.from(
    new Set(tours.map((t) => t.category).filter(Boolean))
  );

  const highlights = Array.from(
    new Set(tours.flatMap((t) => (Array.isArray(t.highlights) ? t.highlights : [])))
  ).slice(0, 8);

  const pickupPoints = Array.from(
    new Set(tours.map((t) => t.pickup_location).filter((p): p is string => Boolean(p && p.trim())))
  );

  const placesCovered = Array.from(
    new Set(tours.flatMap((t) => extractItineraryCitiesFromTour(t)))
  );

  return {
    minDays,
    maxDays,
    minPrice,
    suggestedDuration,
    categories,
    highlights,
    pickupPoints,
    placesCovered,
  };
}

function buildDefaultStateFaqs(
  destinationName: string,
  stateName: string,
  tours: Tour[],
  placesCovered: string[],
  suggestedDuration: string
): ClusterFaqItem[] {
  const faqs: ClusterFaqItem[] = [
    {
      question: `How many ${destinationName} tour packages are available for ${stateName}?`,
      answer: `TourTripHolidays currently offers ${tours.length} published ${destinationName} tour ${
        tours.length === 1 ? "package" : "packages"
      } in ${stateName}, with durations ranging across ${suggestedDuration}.`,
    },
  ];
  if (placesCovered.length > 0) {
    faqs.push({
      question: `Which places are covered in ${destinationName} tour packages?`,
      answer: `Depending on your chosen itinerary, our ${destinationName} packages cover ${placesCovered
        .slice(0, 8)
        .join(", ")}.`,
    });
  }
  faqs.push({
    question: `Can I customize a ${destinationName} tour itinerary?`,
    answer: `Yes. Every ${destinationName} itinerary can be customized for travel dates, hotel category, pickup point, and private sightseeing transfers.`,
  });
  return faqs;
}

function buildDefaultOriginFaqs(
  destinationName: string,
  cityName: string,
  tours: Tour[],
  pickupPoints: string[],
  suggestedDuration: string
): ClusterFaqItem[] {
  return [
    {
      question: `Where do ${destinationName} tour packages from ${cityName} start and end?`,
      answer:
        pickupPoints.length > 0
          ? `Verified pickup and drop points for these packages include ${pickupPoints.join(", ")}.`
          : `${cityName} is a verified pickup hub for our ${destinationName} tour itineraries.`,
    },
    {
      question: `What is the typical duration for ${destinationName} packages from ${cityName}?`,
      answer: `Available published packages starting from ${cityName} span ${suggestedDuration} across ${tours.length} curated ${
        tours.length === 1 ? "itinerary" : "itineraries"
      }.`,
    },
    {
      question: `Are private transfers and sightseeing included from ${cityName}?`,
      answer: `Yes, all listed packages include private cab/vehicle transfers as specified in each itinerary's inclusions.`,
    },
  ];
}

function buildDefaultDestinationCityFaqs(
  destinationName: string,
  cityName: string,
  tours: Tour[],
  suggestedDuration: string
): ClusterFaqItem[] {
  return [
    {
      question: `Which ${destinationName} tour packages include ${cityName}?`,
      answer: `${tours.length} published ${destinationName} ${
        tours.length === 1 ? "package includes" : "packages include"
      } ${cityName} in the itinerary: ${tours.map((t) => t.name).join("; ")}.`,
    },
    {
      question: `How many days are recommended for a trip covering ${cityName}?`,
      answer: `Our published ${destinationName} itineraries covering ${cityName} run for ${suggestedDuration}, allowing comfortable sightseeing and transfers.`,
    },
    {
      question: `Can ${cityName} be combined with nearby destinations in ${destinationName}?`,
      answer: `Yes, our packages pair ${cityName} with other verified stops in ${destinationName}. Use the enquiry button to tailor the route.`,
    },
  ];
}

async function fetchAdminClusterOverrides(): Promise<SeoClusterRecord[]> {
  try {
    const { client } = getSupabaseApiClient();
    if (!client) return [];
    const { data, error } = await client
      .from("seo_clusters")
      .select("*")
      .order("created_at", { ascending: true });
    if (error || !Array.isArray(data)) return [];
    return data as SeoClusterRecord[];
  } catch {
    return [];
  }
}

function applyAdminOverride(
  base: ResolvedSeoCluster,
  override?: SeoClusterRecord,
  allPublishedTours?: Tour[]
): ResolvedSeoCluster | null {
  if (!override) return base;
  if (override.status !== "published") return null;

  let tours = base.tours;
  if (Array.isArray(override.tour_ids) && override.tour_ids.length > 0 && allPublishedTours) {
    const matched = allPublishedTours.filter((t) => override.tour_ids!.includes(t.id));
    if (matched.length > 0) tours = matched;
  }

  // Never allow an empty public cluster page
  if (tours.length === 0) return null;

  return {
    ...base,
    id: override.id,
    title: override.title?.trim() || base.title,
    intro: override.intro?.trim() || base.intro,
    travelInfo: {
      ...base.travelInfo,
      ...(override.travel_info || {}),
    },
    faqs:
      Array.isArray(override.faqs) && override.faqs.length > 0
        ? override.faqs
        : base.faqs,
    heroImage: override.hero_image?.trim() || base.heroImage,
    thumbnailImage: override.thumbnail_image?.trim() || base.thumbnailImage,
    seoTitle: override.seo_title?.trim() || base.seoTitle,
    seoDescription: override.seo_description?.trim() || base.seoDescription,
    status: override.status,
    tours,
    isAdminManaged: true,
  };
}

/**
 * Generates all valid State, Origin-City, and Destination-City SEO clusters
 * strictly from currently published tours (plus valid admin-managed overrides).
 */
export async function getAllValidClusters(options?: {
  includeDraftAdminClusters?: boolean;
}): Promise<{
  groups: DestinationClusterGroup[];
  clusters: ResolvedSeoCluster[];
}> {
  const [publishedTours, adminRecords] = await Promise.all([
    getPublishedToursForClusters(),
    fetchAdminClusterOverrides(),
  ]);

  const overrideMap = new Map<string, SeoClusterRecord>();
  for (const rec of adminRecords) {
    overrideMap.set(`${rec.destination_slug}/${rec.cluster_slug}`, rec);
  }

  // Group published tours by normalized destination
  const destBuckets = new Map<
    string,
    { destinationSlug: string; destinationName: string; stateName: string; tours: Tour[] }
  >();

  for (const tour of publishedTours) {
    const norm = normalizeTourDestination(tour);
    if (!norm) continue;
    const existing = destBuckets.get(norm.destinationSlug);
    if (existing) {
      existing.tours.push(tour);
    } else {
      destBuckets.set(norm.destinationSlug, {
        ...norm,
        tours: [tour],
      });
    }
  }

  const allClusters: ResolvedSeoCluster[] = [];
  const groups: DestinationClusterGroup[] = [];

  for (const bucket of destBuckets.values()) {
    const { destinationSlug, destinationName, stateName, tours } = bucket;
    if (tours.length === 0) continue;

    const stateSlug = `from-state-${slugifyCluster(stateName)}`;
    const stateStats = summarizePackageStats(tours);
    const defaultHero = tours.find((t) => t.cover_image)?.cover_image || null;

    const baseStateCluster: ResolvedSeoCluster = {
      id: `auto-${destinationSlug}-${stateSlug}`,
      destinationSlug,
      destinationName,
      clusterType: "state",
      clusterSlug: stateSlug,
      urlPath: `/${destinationSlug}-tour-packages/${stateSlug}`,
      stateName,
      cityName: null,
      title: `${destinationName} Tour Packages — ${stateName}`,
      intro: `Explore ${tours.length} verified ${destinationName} tour ${
        tours.length === 1 ? "package" : "packages"
      } in ${stateName}. Choose from ${
        stateStats.categories.length > 0 ? stateStats.categories.join(", ") : "curated"
      } itineraries spanning ${stateStats.suggestedDuration}.`,
      travelInfo: {
        suggested_duration: stateStats.suggestedDuration,
        places_covered: stateStats.placesCovered,
        pickup_points: stateStats.pickupPoints,
        highlights: stateStats.highlights,
      },
      faqs: buildDefaultStateFaqs(
        destinationName,
        stateName,
        tours,
        stateStats.placesCovered,
        stateStats.suggestedDuration
      ),
      heroImage: defaultHero,
      thumbnailImage: defaultHero,
      seoTitle: `${destinationName} Tour Packages (${stateName}) | TourTripHolidays`,
      seoDescription: `Book ${tours.length} verified ${destinationName} tour packages in ${stateName}. Curated stays, private transfers, and customizable ${stateStats.suggestedDuration} itineraries.`,
      status: "published",
      tours,
      isAdminManaged: false,
    };

    const resolvedState = applyAdminOverride(
      baseStateCluster,
      overrideMap.get(`${destinationSlug}/${stateSlug}`),
      publishedTours
    );

    // 1. Origin-City Clusters (strictly from pickup_location)
    const originBuckets = new Map<string, { cityName: string; tours: Tour[] }>();
    for (const tour of tours) {
      const originCity = extractOriginCityFromTour(tour);
      if (!originCity) continue;
      const key = slugifyCluster(originCity);
      const entry = originBuckets.get(key);
      if (entry) entry.tours.push(tour);
      else originBuckets.set(key, { cityName: originCity, tours: [tour] });
    }

    const originClusters: ResolvedSeoCluster[] = [];
    for (const [cityKey, ob] of originBuckets.entries()) {
      const clusterSlug = `from-${cityKey}`;
      const stats = summarizePackageStats(ob.tours);
      const heroImg = ob.tours.find((t) => t.cover_image)?.cover_image || defaultHero;

      const baseOrigin: ResolvedSeoCluster = {
        id: `auto-${destinationSlug}-${clusterSlug}`,
        destinationSlug,
        destinationName,
        clusterType: "origin_city",
        clusterSlug,
        urlPath: `/${destinationSlug}-tour-packages/${clusterSlug}`,
        stateName,
        cityName: ob.cityName,
        title: `${destinationName} Tour Packages from ${ob.cityName}`,
        intro: `Book ${destinationName} tour packages starting from ${ob.cityName}. Verified pickup from ${
          stats.pickupPoints.join(", ") || ob.cityName
        } with private transfers and curated stays across ${
          stats.placesCovered.slice(0, 5).join(", ") || destinationName
        }.`,
        travelInfo: {
          suggested_duration: stats.suggestedDuration,
          places_covered: stats.placesCovered,
          pickup_points: stats.pickupPoints,
          highlights: stats.highlights,
        },
        faqs: buildDefaultOriginFaqs(
          destinationName,
          ob.cityName,
          ob.tours,
          stats.pickupPoints,
          stats.suggestedDuration
        ),
        heroImage: heroImg,
        thumbnailImage: heroImg,
        seoTitle: `${destinationName} Tour Packages from ${ob.cityName} | TourTripHolidays`,
        seoDescription: `Explore ${ob.tours.length} ${destinationName} tour packages from ${ob.cityName} (${stats.suggestedDuration}). Verified pickups, private sightseeing, and custom itineraries.`,
        status: "published",
        tours: ob.tours,
        isAdminManaged: false,
      };

      const resolved = applyAdminOverride(
        baseOrigin,
        overrideMap.get(`${destinationSlug}/${clusterSlug}`),
        publishedTours
      );
      if (resolved) {
        originClusters.push(resolved);
        allClusters.push(resolved);
      }
    }

    // 2. Destination-City Clusters (strictly from itinerary locations)
    const destCityBuckets = new Map<string, { cityName: string; tours: Tour[] }>();
    for (const tour of tours) {
      const cities = extractItineraryCitiesFromTour(tour);
      for (const cityName of cities) {
        const key = slugifyCluster(cityName);
        const entry = destCityBuckets.get(key);
        if (entry) {
          if (!entry.tours.some((t) => t.id === tour.id)) entry.tours.push(tour);
        } else {
          destCityBuckets.set(key, { cityName, tours: [tour] });
        }
      }
    }

    const destCityClusters: ResolvedSeoCluster[] = [];
    for (const [cityKey, cb] of destCityBuckets.entries()) {
      const clusterSlug = cityKey;
      const stats = summarizePackageStats(cb.tours);
      const heroImg = cb.tours.find((t) => t.cover_image)?.cover_image || defaultHero;

      const baseDestCity: ResolvedSeoCluster = {
        id: `auto-${destinationSlug}-${clusterSlug}`,
        destinationSlug,
        destinationName,
        clusterType: "destination_city",
        clusterSlug,
        urlPath: `/${destinationSlug}-tour-packages/${clusterSlug}`,
        stateName,
        cityName: cb.cityName,
        title: `${cb.cityName} Tour Packages — ${destinationName}`,
        intro: `Discover ${cb.tours.length} ${destinationName} tour ${
          cb.tours.length === 1 ? "package" : "packages"
        } covering ${cb.cityName}. Itineraries span ${stats.suggestedDuration} with verified stays and guided local sightseeing.`,
        travelInfo: {
          suggested_duration: stats.suggestedDuration,
          places_covered: stats.placesCovered,
          pickup_points: stats.pickupPoints,
          highlights: stats.highlights,
        },
        faqs: buildDefaultDestinationCityFaqs(
          destinationName,
          cb.cityName,
          cb.tours,
          stats.suggestedDuration
        ),
        heroImage: heroImg,
        thumbnailImage: heroImg,
        seoTitle: `${cb.cityName} Tour Packages (${destinationName}) | TourTripHolidays`,
        seoDescription: `Compare ${cb.tours.length} ${destinationName} tour packages covering ${cb.cityName}. View day-by-day itineraries, highlights, and customize your trip.`,
        status: "published",
        tours: cb.tours,
        isAdminManaged: false,
      };

      const resolved = applyAdminOverride(
        baseDestCity,
        overrideMap.get(`${destinationSlug}/${clusterSlug}`),
        publishedTours
      );
      if (resolved) {
        destCityClusters.push(resolved);
        allClusters.push(resolved);
      }
    }

    if (resolvedState) allClusters.push(resolvedState);

    // 3. Also include any custom admin-approved origin/destination clusters for this destination
    //    that have explicit published tour_ids (never empty!)
    for (const rec of adminRecords) {
      if (rec.destination_slug !== destinationSlug) continue;
      if (!options?.includeDraftAdminClusters && rec.status !== "published") continue;
      const alreadyExists = allClusters.some(
        (c) => c.destinationSlug === rec.destination_slug && c.clusterSlug === rec.cluster_slug
      );
      if (alreadyExists) continue;

      const linkedTours = Array.isArray(rec.tour_ids) && rec.tour_ids.length > 0
        ? publishedTours.filter((t) => rec.tour_ids!.includes(t.id))
        : [];
      if (linkedTours.length === 0) continue; // Strict rule: never allow empty cluster

      const stats = summarizePackageStats(linkedTours);
      const customCluster: ResolvedSeoCluster = {
        id: rec.id,
        destinationSlug: rec.destination_slug,
        destinationName: rec.destination_name || destinationName,
        clusterType: rec.cluster_type,
        clusterSlug: rec.cluster_slug,
        urlPath: `/${rec.destination_slug}-tour-packages/${rec.cluster_slug}`,
        stateName: rec.state_name || stateName,
        cityName: rec.city_name || null,
        title: rec.title,
        intro: rec.intro || "",
        travelInfo: {
          suggested_duration: stats.suggestedDuration,
          places_covered: stats.placesCovered,
          pickup_points: stats.pickupPoints,
          highlights: stats.highlights,
          ...(rec.travel_info || {}),
        },
        faqs: Array.isArray(rec.faqs) ? rec.faqs : [],
        heroImage: rec.hero_image || defaultHero,
        thumbnailImage: rec.thumbnail_image || defaultHero,
        seoTitle: rec.seo_title || `${rec.title} | TourTripHolidays`,
        seoDescription: rec.seo_description || rec.intro || "",
        status: rec.status,
        tours: linkedTours,
        isAdminManaged: true,
      };

      allClusters.push(customCluster);
      if (customCluster.clusterType === "origin_city") originClusters.push(customCluster);
      else if (customCluster.clusterType === "destination_city") destCityClusters.push(customCluster);
    }

    // 4. Register regional city & state origin landing pages for every published destination
    {
      const destStats = summarizePackageStats(tours);
      const minPriceLabel = destStats.minPrice
        ? `₹${destStats.minPrice.toLocaleString("en-IN")}`
        : null;

      const originItems =
        destinationSlug === "kashmir"
          ? ALL_KASHMIR_INTERNAL_LINKS
          : getInternalLinkSectionsForDestination(
              destinationSlug,
              destinationName,
              destStats.pickupPoints.slice(0, 3).join(" / ")
            ).flatMap((section) => section.items);

      for (const item of originItems) {
        const alreadyExists = allClusters.some(
          (c) =>
            c.destinationSlug === destinationSlug &&
            c.clusterSlug.toLowerCase() === item.slug.toLowerCase()
        );
        if (alreadyExists) continue;

        const resolvedType =
          item.kind === "destination_city" ? "destination_city" : "origin_city";

        const baseOriginCluster: ResolvedSeoCluster = {
          id: `auto-${destinationSlug}-${item.slug}`,
          destinationSlug,
          destinationName,
          clusterType: resolvedType,
          clusterSlug: item.slug,
          urlPath: item.href,
          stateName,
          cityName: item.name,
          title: item.anchorText,
          intro: `Book curated ${destinationName} tour packages from ${item.name} with TourTripHolidays. ${item.connectivityNote} Choose from ${tours.length} verified ${destStats.suggestedDuration} itineraries covering ${
            destStats.placesCovered.slice(0, 5).join(", ") || destinationName
          } with private transfers and verified stays.`,
          travelInfo: {
            suggested_duration: destStats.suggestedDuration,
            places_covered: destStats.placesCovered,
            pickup_points: destStats.pickupPoints,
            highlights: destStats.highlights,
            how_to_reach: item.connectivityNote,
          },
          faqs: [
            {
              question: `How can I travel from ${item.name} for ${destinationName} tour packages?`,
              answer: `${item.connectivityNote} Our dedicated local team coordinates pickup and sightseeing transfers throughout your trip.`,
            },
            {
              question: `What is the starting price for ${destinationName} tour packages from ${item.name}?`,
              answer: `Our published ${destinationName} land packages ${
                minPriceLabel
                  ? `start from ${minPriceLabel} per person`
                  : "offer flexible custom pricing"
              } across ${tours.length} verified ${
                tours.length === 1 ? "itinerary" : "itineraries"
              } (${destStats.suggestedDuration}), including verified accommodations and private transfers.`,
            },
            {
              question: `Can I customize a ${destinationName} itinerary from ${item.name}?`,
              answer: `Yes. All ${tours.length} ${destinationName} packages (${tours
                .map((t) => t.name)
                .join("; ")}) can be customized for travel dates, arrival times from ${item.name}, hotel category, and private vehicle upgrades.`,
            },
          ],
          heroImage: defaultHero,
          thumbnailImage: defaultHero,
          seoTitle: `${item.anchorText} | TourTripHolidays`,
          seoDescription: `Book ${tours.length} verified ${item.anchorText}${
            minPriceLabel ? ` starting ${minPriceLabel}` : ""
          } (${destStats.suggestedDuration}). Verified stays, curated sightseeing & private transfers.`,
          status: "published",
          tours,
          isAdminManaged: false,
        };

        const resolved = applyAdminOverride(
          baseOriginCluster,
          overrideMap.get(`${destinationSlug}/${item.slug}`),
          publishedTours
        );
        if (resolved) {
          allClusters.push(resolved);
        }
      }
    }

    groups.push({
      destinationSlug,
      destinationName,
      stateName,
      stateCluster: resolvedState,
      originCityClusters: originClusters,
      destinationCityClusters: destCityClusters,
      totalPublishedTours: tours.length,
    });
  }

  return { groups, clusters: allClusters };
}

export async function getClusterByRoute(
  destinationSlug: string,
  clusterSlug: string
): Promise<{
  cluster: ResolvedSeoCluster | null;
  group: DestinationClusterGroup | null;
}> {
  const { groups, clusters } = await getAllValidClusters();
  const cleanDest = destinationSlug.toLowerCase().replace(/-tour-packages$/, "");
  const cleanSlug = clusterSlug.toLowerCase();

  const cluster =
    clusters.find(
      (c) =>
        c.destinationSlug.toLowerCase() === cleanDest &&
        c.clusterSlug.toLowerCase() === cleanSlug
    ) || null;

  const group =
    groups.find((g) => g.destinationSlug.toLowerCase() === cleanDest) || null;

  return { cluster, group };
}
