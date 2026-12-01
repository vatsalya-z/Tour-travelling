import { Tour } from "@/types/tour";
import { PackageAnalysis } from "@/types/ai-images";

const GENERIC_WORDS = new Set([
  "arrival",
  "departure",
  "day",
  "night",
  "nights",
  "days",
  "tour",
  "package",
  "holiday",
  "holidays",
  "trip",
  "local",
  "sightseeing",
  "transfer",
  "airport",
  "railway",
  "station",
  "hotel",
  "resort",
  "check-in",
  "checkout",
  "dinner",
  "breakfast",
  "lunch",
  "return",
  "drive",
  "evening",
  "morning",
  "full",
  "half",
  "free",
  "leisure",
  "excursion",
  "welcome",
  "india",
  "customized",
  "private",
  "group",
]);

function normalizeList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

function dedupeStrings(items: string[], maxCount: number): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of items) {
    const clean = raw.replace(/\s+/g, " ").trim();
    if (!clean || clean.length < 3) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= maxCount) break;
  }
  return result;
}

/**
 * Classifies the package's true experiential theme so even multiple packages
 * in the same state produce completely distinct visual subjects and prompts.
 */
function classifyPackageTheme(tour: Tour, combinedText: string): string {
  const lower = combinedText.toLowerCase();

  if (/textile|handloom|ikat|sambalpuri|weaving|weaver|silk|loom|kotpad/.test(lower)) {
    return "Handloom, Textile & Traditional Weaving Heritage";
  }
  if (/art\b|craft|pattachitra|pipili|appliqu|dhokra|dokra|filigree|tarakasi|artisan/.test(lower)) {
    return "Traditional Art, Craft & Artisan Village Heritage";
  }
  if (/tribal|koraput|dongria|bonda|deomali|eastern ghats|haat|village/.test(lower)) {
    return "Indigenous Tribal Culture, Markets & Eastern Ghats Nature";
  }
  if (/wildlife|bird|mangalajodi|chilika|bhitarkanika|mangrove|safari|dolphin|sanctuary|wetland|tiger|rhino/.test(lower)) {
    return "Wildlife, Wetlands, Lagoons & Coastal Eco-Nature";
  }
  if (/temple|konark|jagannath|heritage|monument|fort|palace|golden triangle|hawa mahal|amber fort|cultural/.test(lower)) {
    return "Architectural Heritage, Ancient Monuments & Sacred Cultural Sites";
  }
  if (/winter|snow|ski|gondola|gulmarg|doodhpathri|frozen/.test(lower)) {
    return "Snow-Capped Alpine Landscapes, Winter Valleys & Mountain Culture";
  }
  if (/houseboat|dal lake|shikara|backwater|alleppey|lagoon|munnar|tea garden/.test(lower)) {
    return "Serene Waters, Houseboats, Lakes & Lush Valleys";
  }
  if (/desert|jaisalmer|sand dunes|camel|thar/.test(lower)) {
    return "Golden Desert Dunes, Sandstone Forts & Royal Heritage";
  }
  if (/honeymoon|romantic/.test(lower)) {
    return "Romantic Scenic Landscapes, Gardens & Mountain/Lake Retreats";
  }

  return `${tour.category || "Cultural & Scenic"} Destination Travel Experience`;
}

/**
 * Extracts real sightseeing locations and attractions directly from the package
 * name, highlights, itinerary days, and descriptions without inventing places.
 */
function extractAttractionsAndExperiences(tour: Tour): {
  attractions: string[];
  experiences: string[];
} {
  const attractions: string[] = [];
  const experiences: string[] = [];

  const highlights = normalizeList(tour.highlights);
  for (const h of highlights) {
    experiences.push(h);
    // Extract proper-noun phrases from highlight strings
    const properMatches = h.match(/\b([A-Z][a-zA-Z'’-]+(?:\s+(?:of|and|&)?\s*[A-Z][a-zA-Z'’-]+){0,3})\b/g);
    if (properMatches) {
      for (const m of properMatches) {
        const cleaned = m.trim();
        if (!GENERIC_WORDS.has(cleaned.toLowerCase())) {
          attractions.push(cleaned);
        }
      }
    }
  }

  const itinerary = Array.isArray(tour.itinerary) ? tour.itinerary : [];
  for (const day of itinerary) {
    if (day?.title) {
      const titleClean = day.title
        .replace(/^Day\s*\d+\s*[:–-]?\s*/i, "")
        .trim();
      if (titleClean) {
        experiences.push(titleClean);
      }
      const matches = titleClean.match(
        /\b([A-Z][a-zA-Z'’-]+(?:\s+(?:and|&|of|Ki|ka)?\s*[A-Z][a-zA-Z'’-]+){0,3})\b/g
      );
      if (matches) {
        for (const m of matches) {
          if (!GENERIC_WORDS.has(m.toLowerCase())) {
            attractions.push(m.trim());
          }
        }
      }
    }
    if (day?.activities) {
      experiences.push(day.activities);
    }
    if (day?.description) {
      const descMatches = day.description.match(
        /\b([A-Z][a-zA-Z'’-]+(?:\s+(?:Temple|Lake|Valley|Fort|Palace|Garden|Bagh|Bridge|Waterfall|Sanctuary|Beach|Museum|Village|River|Hills|Ghats|Pass|Tunnel|Park|Point|Market|Island)){1,2})\b/g
      );
      if (descMatches) {
        attractions.push(...descMatches);
      }
    }
  }

  // Extract parenthetical or route stops from tour name and route
  const nameLocations = tour.name.match(/\(([^)]+)\)/);
  if (nameLocations?.[1]) {
    nameLocations[1]
      .split(/,|&|\band\b|→|->|-/)
      .map((s) => s.trim())
      .filter((s) => s.length > 2 && !/night|day|jammu to jammu/i.test(s))
      .forEach((s) => attractions.unshift(s));
  }

  if (tour.route) {
    tour.route
      .split(/→|->|,/)
      .map((s) => s.trim())
      .filter((s) => s.length > 2)
      .forEach((s) => attractions.push(s));
  }

  return {
    attractions: dedupeStrings(attractions, 12),
    experiences: dedupeStrings(experiences, 12),
  };
}

/**
 * Builds destination- and theme-specific Google search queries using real package data.
 */
function buildSearchQueries(
  destinationName: string,
  state: string,
  theme: string,
  attractions: string[],
  experiences: string[]
): string[] {
  const region = state || destinationName;
  const queries: string[] = [];

  // Query 1: Top attraction + region
  if (attractions.length > 0) {
    queries.push(`${attractions[0]} ${region} official tourism photography`);
  }

  // Query 2: Secondary attractions
  if (attractions.length > 1) {
    queries.push(`${attractions[1]} ${region} landscape architecture`);
  }
  if (attractions.length > 2) {
    queries.push(`${attractions[2]} ${region} sightseeing attraction`);
  }

  // Query 3: Theme + region
  const themeShort = theme.split(",")[0].trim();
  queries.push(`${region} ${themeShort} tourism`);

  // Query 4: Specific experiential highlight
  if (experiences.length > 0) {
    const expWords = experiences[0]
      .replace(/[^\w\s-]/g, " ")
      .trim()
      .split(/\s+/)
      .slice(0, 6)
      .join(" ");
    if (expWords.length > 5) {
      queries.push(`${expWords} ${region}`);
    }
  }

  return dedupeStrings(queries, 4);
}

/**
 * Performs deep package analysis across all Supabase `tours` and `destinations` fields.
 */
export function analyzeTourPackage(tour: Tour): PackageAnalysis {
  const destinationName = tour.destination?.name || tour.state || "India";
  const state = tour.state || tour.destination?.state || destinationName;

  const itineraryText = (Array.isArray(tour.itinerary) ? tour.itinerary : [])
    .map((d) => `${d.title || ""} ${d.description || ""} ${d.activities || ""}`)
    .join(" ");

  const combinedText = [
    tour.name,
    tour.short_description || "",
    tour.description || "",
    tour.category || "",
    tour.tour_type || "",
    normalizeList(tour.highlights).join(" "),
    itineraryText,
    tour.meta_keywords || "",
  ].join(" ");

  const theme = classifyPackageTheme(tour, combinedText);
  const { attractions, experiences } = extractAttractionsAndExperiences(tour);
  const searchQueries = buildSearchQueries(
    destinationName,
    state,
    theme,
    attractions,
    experiences
  );

  const routeSummary =
    tour.route?.trim() ||
    [tour.pickup_location, ...attractions.slice(0, 3), tour.drop_location]
      .filter(Boolean)
      .join(" -> ") ||
    destinationName;

  return {
    tourId: tour.id,
    tourSlug: tour.slug,
    tourName: tour.name,
    destinationName,
    state,
    category: tour.category || "Tour",
    tourType: tour.tour_type || "Customized Tour",
    theme,
    durationLabel: `${tour.nights}N / ${tour.days}D`,
    routeSummary,
    attractions,
    experiences,
    searchQueries,
    existingCoverImage: tour.cover_image || null,
    existingGalleryImages: normalizeList(tour.gallery_images),
  };
}
