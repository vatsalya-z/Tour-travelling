import { Tour } from "@/types/tour";
import {
  ALL_IMAGE_SLOTS,
  ImageSlotKey,
  PackageAnalysis,
  ResearchResult,
  SlotPromptSpec,
  VisualReference,
} from "@/types/ai-images";
import { analyzeTourPackage } from "./package-analyzer";
import { generateGeminiText, getGeminiResearchModel } from "./gemini-client";

const SLOT_METADATA: Record<
  ImageSlotKey,
  { label: string; roleDescription: string }
> = {
  cover: {
    label: "Cover Image (16:9)",
    roleDescription: "Hero banner & listing card showcasing the main destination or flagship attraction",
  },
  "gallery-1": {
    label: "Gallery Image 1",
    roleDescription: "Primary sightseeing attraction directly from the itinerary",
  },
  "gallery-2": {
    label: "Gallery Image 2",
    roleDescription: "Distinct landscape, valley, waterfront, or secondary destination stop",
  },
  "gallery-3": {
    label: "Gallery Image 3",
    roleDescription: "Cultural, architectural, wildlife, craft, or adventure experience from the package",
  },
  "gallery-4": {
    label: "Gallery Image 4",
    roleDescription: "Complementary local atmosphere, scenic vista, or heritage moment",
  },
};

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "google-research";
  }
}

/**
 * Optional Google Custom Search JSON API (`searchType=image`) lookup when configured.
 * Strictly used for visual reference metadata — never persisted or hotlinked to the website.
 */
async function searchGoogleImagesApi(queries: string[]): Promise<{
  references: VisualReference[];
  used: boolean;
}> {
  const apiKey = (process.env.GOOGLE_SEARCH_API_KEY || "").trim();
  const cx = (process.env.GOOGLE_SEARCH_CX || "").trim();
  if (!apiKey || !cx) {
    return { references: [], used: false };
  }

  const references: VisualReference[] = [];
  const seen = new Set<string>();

  for (const query of queries.slice(0, 3)) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const url = new URL("https://customsearch.googleapis.com/customsearch/v1");
      url.searchParams.set("key", apiKey);
      url.searchParams.set("cx", cx);
      url.searchParams.set("q", query);
      url.searchParams.set("searchType", "image");
      url.searchParams.set("imgType", "photo");
      url.searchParams.set("imgSize", "large");
      url.searchParams.set("safe", "active");
      url.searchParams.set("num", "4");

      const res = await fetch(url.toString(), { signal: controller.signal });
      if (!res.ok) continue;
      const json = await res.json();
      const items: any[] = Array.isArray(json?.items) ? json.items : [];

      for (const item of items) {
        const contextUrl = item?.image?.contextLink || item?.link || "";
        const thumbnailUrl = item?.image?.thumbnailLink || "";
        if (!contextUrl || seen.has(contextUrl)) continue;
        seen.add(contextUrl);

        const domain = item?.displayLink || extractDomain(contextUrl);
        const isOpenWikimedia =
          domain.includes("wikimedia.org") || domain.includes("wikipedia.org");

        references.push({
          id: `gimg-${references.length + 1}`,
          title: item?.title || query,
          source: "google_images",
          sourceDomain: domain,
          contextUrl,
          thumbnailUrl: thumbnailUrl || undefined,
          license: isOpenWikimedia ? "Wikimedia / Open License" : "Google Search Reference Only",
          permitForGeminiReference: isOpenWikimedia,
          queryUsed: query,
        });
      }
    } catch {
      // Non-fatal: fall back to Gemini Google Search grounding + Wikimedia
    } finally {
      clearTimeout(timer);
    }
  }

  return { references, used: references.length > 0 };
}

/**
 * Searches Wikimedia Commons for open-licensed (CC0 / CC-BY / Public Domain)
 * destination reference images with explicit license metadata.
 */
async function searchWikimediaOpenReferences(
  attractions: string[],
  region: string
): Promise<VisualReference[]> {
  const references: VisualReference[] = [];
  const seen = new Set<string>();

  const candidateTerms = attractions.length > 0
    ? attractions.slice(0, 4).map((a) => `${a} ${region}`.trim())
    : [region];

  for (const cleanQ of candidateTerms) {
    if (!cleanQ) continue;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const apiUrl = new URL("https://commons.wikimedia.org/w/api.php");
      apiUrl.searchParams.set("action", "query");
      apiUrl.searchParams.set("format", "json");
      apiUrl.searchParams.set("generator", "search");
      apiUrl.searchParams.set("gsrnamespace", "6");
      apiUrl.searchParams.set("gsrsearch", `${cleanQ} filetype:bitmap`);
      apiUrl.searchParams.set("gsrlimit", "4");
      apiUrl.searchParams.set("prop", "imageinfo");
      apiUrl.searchParams.set("iiprop", "url|mime|extmetadata");
      apiUrl.searchParams.set("iiurlwidth", "640");
      apiUrl.searchParams.set("origin", "*");

      const res = await fetch(apiUrl.toString(), {
        signal: controller.signal,
        headers: {
          "User-Agent": "TourTripHolidays-VisualResearch/1.0 (+https://tourtripholidays.com)",
        },
      });
      if (!res.ok) continue;
      const json = await res.json();
      const pages = json?.query?.pages ? Object.values(json.query.pages) : [];

      for (const page of pages as any[]) {
        const info = page?.imageinfo?.[0];
        if (!info) continue;
        const mime = String(info.mime || "").toLowerCase();
        if (!mime.startsWith("image/jpeg") && !mime.startsWith("image/png") && !mime.startsWith("image/webp")) {
          continue;
        }
        const contextUrl = info.descriptionurl || info.url || "";
        const thumbUrl = info.thumburl || info.url || "";
        if (!thumbUrl || seen.has(contextUrl)) continue;
        seen.add(contextUrl);

        const licenseShort = String(
          info?.extmetadata?.LicenseShortName?.value || "Wikimedia Commons"
        ).replace(/<[^>]+>/g, "");
        const isPermitted =
          /cc0|public domain|cc-by|cc by|pd/i.test(licenseShort) &&
          !/nc|nd/i.test(licenseShort);

        const cleanTitle = String(page.title || cleanQ)
          .replace(/^File:/i, "")
          .replace(/\.[^.]+$/, "")
          .replace(/_/g, " ");

        references.push({
          id: `wiki-${references.length + 1}`,
          title: cleanTitle,
          source: "wikimedia",
          sourceDomain: "commons.wikimedia.org",
          contextUrl,
          thumbnailUrl: thumbUrl,
          license: licenseShort,
          permitForGeminiReference: isPermitted,
          queryUsed: cleanQ,
        });
      }
    } catch {
      // Non-fatal
    } finally {
      clearTimeout(timer);
    }
  }

  return references.slice(0, 8);
}

function parseJsonObjectFromText(raw: string): any {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Could not parse structured JSON from Gemini prompt architect");
  }
}

function buildFallbackPrompts(
  analysis: PackageAnalysis,
  visualCharacteristics: string[]
): SlotPromptSpec[] {
  const attr = analysis.attractions;
  const exp = analysis.experiences;
  const region = `${analysis.destinationName}${analysis.state && analysis.state !== analysis.destinationName ? `, ${analysis.state}` : ""}, India`;
  const visualContext = visualCharacteristics.slice(0, 3).join("; ") || `${analysis.theme} in ${region}`;

  const specs: Array<{ slot: ImageSlotKey; subject: string; location: string; focus: string }> = [
    {
      slot: "cover",
      subject: attr[0] || analysis.tourName,
      location: region,
      focus: `Wide-angle hero travel photograph of ${attr[0] || analysis.destinationName} capturing ${analysis.theme}. Visual details: ${visualContext}. Golden hour light, crisp architectural and landscape realism.`,
    },
    {
      slot: "gallery-1",
      subject: attr[1] || exp[0] || `${analysis.destinationName} Signature Attraction`,
      location: attr[1] || region,
      focus: `Editorial travel photograph of ${attr[1] || exp[0] || analysis.destinationName} in ${region}, showcasing authentic local landmark architecture and natural atmosphere.`,
    },
    {
      slot: "gallery-2",
      subject: attr[2] || `${analysis.state} Scenic Landscape`,
      location: attr[2] || region,
      focus: `Panoramic scenic landscape photograph in ${region} featuring ${attr[2] || exp[1] || analysis.theme} from a distinct daytime vantage point.`,
    },
    {
      slot: "gallery-3",
      subject: exp[0] || `${analysis.category} Cultural Experience`,
      location: attr[3] || region,
      focus: `Authentic regional cultural or nature experience in ${region}: ${exp[0] || analysis.theme}, captured candidly with realistic local textures and surroundings.`,
    },
    {
      slot: "gallery-4",
      subject: exp[1] || attr[3] || `${analysis.destinationName} Heritage & Atmosphere`,
      location: attr[4] || region,
      focus: `Complementary destination travel photograph in ${region} highlighting ${exp[1] || attr[3] || analysis.routeSummary}, warm ambient lighting and genuine geographic detail.`,
    },
  ];

  return specs.map((item) => ({
    slot: item.slot,
    label: SLOT_METADATA[item.slot].label,
    roleDescription: SLOT_METADATA[item.slot].roleDescription,
    subject: item.subject,
    location: item.location,
    prompt: item.focus,
    aspectRatio: "16:9",
    targetPath: `tour-images/${analysis.tourSlug}/${item.slot}.webp`,
  }));
}

/**
 * Full Step 1-4 Research & Prompt Pipeline:
 * 1. Analyze package details from Supabase
 * 2. Run live Google Search grounding + optional Google Images API + Wikimedia open visual lookup
 * 3. Generate 5 distinct, destination-accurate image prompts
 */
export async function researchTourAndPreparePrompts(tour: Tour): Promise<ResearchResult> {
  const analysis = analyzeTourPackage(tour);
  const researchModel = getGeminiResearchModel();

  const itineraryDigest = (Array.isArray(tour.itinerary) ? tour.itinerary : [])
    .slice(0, 10)
    .map(
      (d) =>
        `Day ${d.day}: ${d.title || ""} — ${d.description || ""}${d.activities ? ` (Activities: ${d.activities})` : ""}`
    )
    .join("\n");

  const packageDossier = [
    `Tour Name: ${analysis.tourName}`,
    `Destination / State: ${analysis.destinationName} (${analysis.state})`,
    `Category & Type: ${analysis.category} | ${analysis.tourType}`,
    `Theme: ${analysis.theme}`,
    `Duration: ${analysis.durationLabel}`,
    `Route: ${analysis.routeSummary}`,
    `Short Description: ${tour.short_description || "N/A"}`,
    `Description: ${tour.description || "N/A"}`,
    `Highlights: ${analysis.experiences.join(" | ") || "N/A"}`,
    `Identified Attractions: ${analysis.attractions.join(", ") || analysis.destinationName}`,
    itineraryDigest ? `Itinerary:\n${itineraryDigest}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  // Run Google Search Grounding + optional Google Images API + Wikimedia Commons in parallel
  const [groundedResearch, googleImgResult, wikimediaRefs] = await Promise.all([
    generateGeminiText({
      model: researchModel,
      useGoogleSearch: true,
      temperature: 0.2,
      systemInstruction:
        "You are an expert Indian destination researcher and travel photography director. Use Google Search to inspect official state tourism websites and verified travel sources so every architectural feature, stone/wood material, landscape, water color, flora, and cultural attire you describe matches reality.",
      prompt: `Research the REAL-WORLD visual appearance of the exact destination and attractions for this tour package using Google Search. Prioritize official Indian state tourism sources (e.g., incredibleindia.gov.in, odishatourism.gov.in, jktourism.jk.gov.in, tourism.rajasthan.gov.in, keralatourism.org, meghalayatourism.in) and Wikipedia/UNESCO descriptions.

Package Dossier:
${packageDossier}

Return a factual visual research dossier covering:
1. Concise summary of the destination & package theme.
2. Specific visual characteristics of each real attraction mentioned in the package (exact architecture style, building materials/colors, surrounding landscape, water/mountain/forest features, traditional crafts/wildlife if applicable).
3. Distinct visual differences so this package looks authentic to its itinerary rather than generic.`,
    }),
    searchGoogleImagesApi(analysis.searchQueries),
    searchWikimediaOpenReferences(analysis.attractions, analysis.state || analysis.destinationName),
  ]);

  const combinedReferences: VisualReference[] = [
    ...googleImgResult.references,
    ...wikimediaRefs,
  ];

  // Add Google Search grounded web chunks as reference links too
  groundedResearch.groundingChunks.slice(0, 6).forEach((chunk, idx) => {
    const domain = extractDomain(chunk.url);
    if (!combinedReferences.some((r) => r.contextUrl === chunk.url)) {
      combinedReferences.push({
        id: `gsearch-${idx + 1}`,
        title: chunk.title,
        source: "google_search",
        sourceDomain: domain,
        contextUrl: chunk.url,
        license: "Google Search Grounded Source",
        permitForGeminiReference: false,
        queryUsed: groundedResearch.webSearchQueries[0] || analysis.searchQueries[0] || analysis.destinationName,
      });
    }
  });

  // Step 3: Prompt Architect — synthesize package dossier + grounded visual research into 5 distinct 16:9 image prompts
  const promptArchitectResp = await generateGeminiText({
    model: researchModel,
    useGoogleSearch: false,
    responseMimeType: "application/json",
    temperature: 0.35,
    systemInstruction:
      "You are an editorial travel photography prompt engineer. Produce strict JSON only. Every prompt must depict a real attraction or experience explicitly present in the tour package and grounded visual research. Never invent landmarks, never repeat the same subject across slots, and never include text, logos, watermarks, or collage instructions.",
    prompt: `Based on the Tour Package Dossier and Google Visual Research below, create:
1. "researchSummary": 2-3 sentence factual summary of what makes this package visually distinct.
2. "visualCharacteristics": array of 5 concise bullet strings describing verified real-world visual cues (stone textures, lake boats, craft details, snow valleys, etc.).
3. "slots": object with keys "cover", "gallery-1", "gallery-2", "gallery-3", "gallery-4". Each key maps to:
   - "subject": short title of the specific real attraction or experience
   - "location": real town/site/state in India
   - "prompt": rich 60-100 word photorealistic photography prompt describing exact subject, real-world architecture/geography from the research, camera angle, lens perspective, natural lighting, atmospheric depth, and authentic cultural/nature details. Each of the 5 slots MUST have a completely different subject and composition:
     * cover: Flagship hero destination/attraction in 16:9 widescreen grandeur
     * gallery-1: Main sightseeing attraction from the itinerary
     * gallery-2: Different landscape, valley, coast, lagoon, or secondary town from the itinerary
     * gallery-3: Cultural, architectural, wildlife, craft, or adventure activity specific to this package
     * gallery-4: Complementary destination experience or atmospheric local scene from the itinerary

Tour Package Dossier:
${packageDossier}

Google Visual Research:
${groundedResearch.text}`,
  });

  let researchSummary = `${analysis.theme} across ${analysis.destinationName} (${analysis.durationLabel}).`;
  let visualCharacteristics: string[] = [];
  let slotPrompts: SlotPromptSpec[];

  try {
    const parsed = parseJsonObjectFromText(promptArchitectResp.text);
    if (typeof parsed?.researchSummary === "string" && parsed.researchSummary.trim()) {
      researchSummary = parsed.researchSummary.trim();
    }
    if (Array.isArray(parsed?.visualCharacteristics)) {
      visualCharacteristics = parsed.visualCharacteristics
        .map((v: unknown) => (typeof v === "string" ? v.trim() : ""))
        .filter(Boolean)
        .slice(0, 6);
    }

    const slotsObj = parsed?.slots || {};
    const built: SlotPromptSpec[] = [];
    for (const slot of ALL_IMAGE_SLOTS) {
      const entry = slotsObj[slot];
      if (entry && typeof entry.prompt === "string" && entry.prompt.trim().length > 20) {
        built.push({
          slot,
          label: SLOT_METADATA[slot].label,
          roleDescription: SLOT_METADATA[slot].roleDescription,
          subject:
            typeof entry.subject === "string" && entry.subject.trim()
              ? entry.subject.trim()
              : analysis.attractions[0] || analysis.tourName,
          location:
            typeof entry.location === "string" && entry.location.trim()
              ? entry.location.trim()
              : analysis.destinationName,
          prompt: entry.prompt.trim(),
          aspectRatio: "16:9",
          targetPath: `tour-images/${analysis.tourSlug}/${slot}.webp`,
        });
      }
    }

    slotPrompts =
      built.length === ALL_IMAGE_SLOTS.length
        ? built
        : buildFallbackPrompts(analysis, visualCharacteristics);
  } catch {
    slotPrompts = buildFallbackPrompts(analysis, visualCharacteristics);
  }

  return {
    analysis: {
      ...analysis,
      searchQueries:
        groundedResearch.webSearchQueries.length > 0
          ? groundedResearch.webSearchQueries.slice(0, 5)
          : analysis.searchQueries,
    },
    researchSummary,
    visualCharacteristics,
    references: combinedReferences,
    trustedSources: groundedResearch.groundingChunks.slice(0, 6),
    slotPrompts,
    researchModel,
    googleImageSearchUsed: googleImgResult.used,
  };
}
