import { getSupabaseApiClient } from "@/lib/supabase/api";
import { DEFAULT_TOURS } from "@/lib/tour-default-data";
import { getAllPublishedBlogs } from "@/lib/blog-service";
import { getAllValidClusters } from "@/lib/seo/cluster-engine";
import { Destination, DestinationFAQItem } from "@/types/destination";
import { Tour } from "@/types/tour";
import { Blog } from "@/types/blog";

export interface DestinationPageData {
  destination: Destination;
  tours: Tour[];
  nearbyDestinations: Destination[];
  faqs: DestinationFAQItem[];
  relatedBlogs: Blog[];
  relatedClusterLinks: Array<{ title: string; urlPath: string }>;
}

function normalizeTour(raw: any): Tour {
  return {
    ...raw,
    gallery_images: Array.isArray(raw.gallery_images) ? raw.gallery_images : [],
    highlights: Array.isArray(raw.highlights) ? raw.highlights : [],
    itinerary: Array.isArray(raw.itinerary) ? raw.itinerary : [],
    inclusions: Array.isArray(raw.inclusions) ? raw.inclusions : [],
    exclusions: Array.isArray(raw.exclusions) ? raw.exclusions : [],
    faqs: Array.isArray(raw.faqs) ? raw.faqs : [],
  } as Tour;
}

export async function getPublishedDestinations(): Promise<Destination[]> {
  try {
    const { client } = getSupabaseApiClient();
    if (!client) return [];
    const { data, error } = await client
      .from("destinations")
      .select("*")
      .eq("status", "published")
      .order("name", { ascending: true });

    if (error || !Array.isArray(data)) return [];
    return data as Destination[];
  } catch (err) {
    console.warn("[destination-service] Failed to fetch destinations:", err);
    return [];
  }
}

export async function getDestinationPageData(
  slug: string
): Promise<DestinationPageData | null> {
  const cleanSlug = (slug || "").trim().toLowerCase();
  if (!cleanSlug) return null;

  const { client } = getSupabaseApiClient();
  if (!client) return null;

  const { data: allDestsRaw, error: destError } = await client
    .from("destinations")
    .select("*")
    .eq("status", "published")
    .order("name", { ascending: true });

  if (destError || !Array.isArray(allDestsRaw)) return null;

  const allPublishedDests = allDestsRaw as Destination[];
  const destination = allPublishedDests.find(
    (d) => d.slug.toLowerCase() === cleanSlug
  );
  if (!destination) return null;

  // Fetch all published tours from Supabase (fallback to DEFAULT_TOURS)
  let allPublishedTours: Tour[] = [];
  try {
    const { data: toursData, error: toursError } = await client
      .from("tours")
      .select("*, destination:destinations(id, name, slug, state)")
      .eq("status", "published")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (!toursError && Array.isArray(toursData) && toursData.length > 0) {
      allPublishedTours = toursData.map(normalizeTour);
    } else {
      allPublishedTours = DEFAULT_TOURS.filter(
        (t) => t.status === "published"
      ) as Tour[];
    }
  } catch {
    allPublishedTours = DEFAULT_TOURS.filter(
      (t) => t.status === "published"
    ) as Tour[];
  }

  // Match tours: destination_id === destination.id OR featured_tour_ids OR state/name match if state-level
  const featuredSet = new Set(
    Array.isArray(destination.featured_tour_ids)
      ? destination.featured_tour_ids
      : []
  );
  const destNameLower = destination.name.trim().toLowerCase();
  const destStateLower = destination.state.trim().toLowerCase();
  const isStateLevel =
    destNameLower === destStateLower || destNameLower.includes(destStateLower);

  const matchedTourMap = new Map<string, Tour>();
  for (const t of allPublishedTours) {
    if (t.status !== "published") continue;
    const tourStateLower = (t.state || "").trim().toLowerCase();
    const tourDestNameLower = (t.destination?.name || "").trim().toLowerCase();
    const matchesDirect = t.destination_id === destination.id;
    const matchesFeatured = featuredSet.has(t.id);
    const matchesState = isStateLevel && tourStateLower === destStateLower;
    const matchesDestName =
      tourDestNameLower === destNameLower && tourStateLower === destStateLower;

    if (matchesDirect || matchesFeatured || matchesState || matchesDestName) {
      matchedTourMap.set(t.id, t);
    }
  }
  const tours = Array.from(matchedTourMap.values());

  // Nearby destinations (strictly published, ordered by admin selection or same state)
  let nearbyDestinations: Destination[] = [];
  if (
    Array.isArray(destination.nearby_destination_ids) &&
    destination.nearby_destination_ids.length > 0
  ) {
    nearbyDestinations = destination.nearby_destination_ids
      .map((id) =>
        allPublishedDests.find((d) => d.id === id && d.id !== destination.id)
      )
      .filter((d): d is Destination => Boolean(d));
  } else {
    nearbyDestinations = allPublishedDests
      .filter(
        (d) =>
          d.id !== destination.id &&
          d.state.trim().toLowerCase() === destStateLower
      )
      .slice(0, 5);
  }

  // Destination FAQs (preserve existing; fallback to tour FAQs if destination FAQs empty)
  let faqs: DestinationFAQItem[] = [];
  if (Array.isArray(destination.faqs) && destination.faqs.length > 0) {
    faqs = destination.faqs
      .filter((f) => f && f.question && f.answer && f.active !== false)
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  } else {
    const seenQ = new Set<string>();
    for (const t of tours) {
      if (Array.isArray(t.faqs)) {
        for (const f of t.faqs) {
          if (f?.question && f?.answer && !seenQ.has(f.question)) {
            seenQ.add(f.question);
            faqs.push({
              question: f.question,
              answer: f.answer,
              order: f.order,
              active: true,
            });
          }
        }
      }
      if (faqs.length >= 8) break;
    }
  }

  // Related published blogs
  let relatedBlogs: Blog[] = [];
  try {
    const blogs = await getAllPublishedBlogs();
    relatedBlogs = blogs
      .filter((b) => {
        const hay = `${b.title} ${b.excerpt || ""} ${b.category || ""}`.toLowerCase();
        return hay.includes(destNameLower) || hay.includes(destStateLower);
      })
      .slice(0, 3);
  } catch {
    relatedBlogs = [];
  }

  // Related published cluster pages
  let relatedClusterLinks: Array<{ title: string; urlPath: string }> = [];
  try {
    const { clusters } = await getAllValidClusters();
    relatedClusterLinks = clusters
      .filter(
        (c) =>
          c.status === "published" &&
          (c.destinationName.toLowerCase().includes(destNameLower) ||
            c.stateName.toLowerCase() === destStateLower ||
            (c.cityName || "").toLowerCase() === destNameLower)
      )
      .slice(0, 6)
      .map((c) => ({ title: c.title, urlPath: c.urlPath }));
  } catch {
    relatedClusterLinks = [];
  }

  return {
    destination,
    tours,
    nearbyDestinations,
    faqs,
    relatedBlogs,
    relatedClusterLinks,
  };
}
