
export type SearchIntent =
  | "Informational"
  | "Navigational"
  | "Commercial Investigation"
  | "Transactional"
  | "Local Search";

export interface PageKeywordMapping {
  route: string;
  pageName: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  longTailKeywords: string[];
  supportingKeywords: string[];
  searchIntent: SearchIntent[];
  targetAudience: string[];
  relatedQuestions: string[];
  semanticEntities: string[];
  internalLinkingTargets: {
    href: string;
    anchorText: string;
    relationship: "parent" | "child" | "sibling" | "supporting" | "commercial";
  }[];
}

export const KEYWORD_CATEGORIES = {
  primary: [
    "domestic tour packages India",
    "India holiday packages",
    "customizable India tour packages",
    "Kashmir tour packages",
    "Odisha tour packages",
    "Rajasthan heritage tour packages",
    "Kerala backwater tour packages",
    "Himachal Pradesh tour packages",
  ],
  secondary: [
    "family holiday packages in India",
    "honeymoon packages in India",
    "private guided tours India",
    "all 28 states of India tour operator",
    "Indian domestic travel agency",
    "Meghalaya sightseeing packages",
  ],
  longTail: [
    "4 nights 5 days Kashmir houseboat and Gulmarg tour package",
    "Odisha Golden Triangle Bhubaneswar Puri Konark tour",
    "customizable family holiday packages across India with private cab",
    "6 nights 7 days Kashmir winter snow tour with Doodhpathri",
    "Odisha tribal village and handloom heritage tour",
    "Jaipur Jodhpur Udaipur royal heritage fort tour package",
  ],
  informational: [
    "best places to visit in Kashmir in winter",
    "things to know before visiting Dal Lake Srinagar",
    "Kerala Alleppey houseboat travel guide",
    "Odisha Pattachitra artisan village Raghurajpur guide",
    "evening Ganga Aarti Varanasi travel tips",
    "Himachal Pradesh pine valleys road trip guide",
  ],
  commercial: [
    "best domestic travel agency in New Delhi for India tours",
    "Kashmir vs Himachal winter holiday packages comparison",
    "curated cultural tour packages in Odisha",
    "verified 3 star deluxe Kashmir tour packages with meals",
  ],
  transactional: [
    "book Kashmir tour package from Srinagar",
    "enquire custom India holiday itinerary",
    "get quote for Rajasthan family tour package",
    "book Kerala Munnar Alleppey tour package",
  ],
  navigational: [
    "TourTripHolidays",
    "TourTripHolidays.com",
    "TourTripHolidays tour packages",
    "TourTripHolidays contact New Delhi",
  ],
  locationBased: [
    "domestic travel agency in New Delhi India",
    "Jammu to Jammu Kashmir tour package",
    "Srinagar Gulmarg Sonamarg Pahalgam tour",
    "Bhubaneswar Konark Puri Chilika tour",
    "Shimla Manali Solang Valley holiday package",
  ],
  questionBased: [
    "How do I book a customizable domestic tour package in India?",
    "Do prepaid SIM cards work during a Kashmir tour?",
    "What is included in TourTripHolidays land tour packages?",
    "Which destinations are covered in the Odisha Golden Triangle tour?",
    "Can domestic tour packages be customized for families and honeymooners?",
    "Are airport transfers and meals included in Kashmir and Kerala packages?",
  ],
  semanticEntities: [
    "Incredible India",
    "Dal Lake Shikara Ride",
    "Gulmarg Gondola",
    "Konark Sun Temple",
    "Shree Jagannath Temple Puri",
    "Chilika Lake",
    "Alleppey Backwaters",
    "Mehrangarh Fort",
    "City Palace Udaipur",
    "MAP Meal Plan",
    "Private Chauffeur Driven Cab",
  ],
} as const;

export const PAGE_KEYWORD_MAP: Record<string, PageKeywordMapping> = {
  "/": {
    route: "/",
    pageName: "Homepage",
    primaryKeyword: "domestic tour packages India",
    secondaryKeywords: [
      "customizable India holiday packages",
      "tour packages for all 28 states of India",
      "domestic travel agency India",
      "family and honeymoon packages India",
    ],
    longTailKeywords: [
      "customizable domestic tour packages across all 28 states of India",
      "trusted Indian domestic travel partner with 24/7 trip support",
    ],
    supportingKeywords: [
      "Kashmir holiday packages",
      "Odisha cultural tours",
      "Rajasthan fort tours",
      "Kerala houseboat holidays",
      "Himachal mountain escapes",
    ],
    searchIntent: ["Commercial Investigation", "Transactional", "Navigational", "Local Search"],
    targetAudience: [
      "Indian families planning domestic holidays",
      "Honeymoon couples seeking scenic hills or backwaters",
      "Cultural and heritage travelers exploring Indian states",
      "Group travelers and NRI guests visiting India",
    ],
    relatedQuestions: [
      "Which Indian states does TourTripHolidays cover?",
      "Can I customize travel dates, hotels, and sightseeing in my tour package?",
      "What is included in a standard domestic holiday package?",
      "How do I request a free custom travel plan from TourTripHolidays?",
    ],
    semanticEntities: [
      "TourTripHolidays",
      "28 States of India",
      "Jammu & Kashmir",
      "Odisha",
      "Rajasthan",
      "Kerala",
      "Himachal Pradesh",
      "Meghalaya",
      "New Delhi Travel Agency",
    ],
    internalLinkingTargets: [
      { href: "/packages", anchorText: "Explore All Domestic Tour Packages", relationship: "child" },
      { href: "/tours/4-night-5-days-kashmir-paradise-tour", anchorText: "4N/5D Kashmir Paradise Tour", relationship: "commercial" },
      { href: "/tours/odisha-golden-triangle-tour", anchorText: "Odisha Golden Triangle Heritage Tour", relationship: "commercial" },
      { href: "/tours/rajasthan-royal-heritage-tour", anchorText: "Royal Rajasthan Forts & Palaces Tour", relationship: "commercial" },
      { href: "/about", anchorText: "About TourTripHolidays", relationship: "child" },
      { href: "/blog", anchorText: "India Travel Guides & Stories", relationship: "supporting" },
    ],
  },

  "/packages": {
    route: "/packages",
    pageName: "Tour Packages Catalog",
    primaryKeyword: "India tour packages catalog",
    secondaryKeywords: [
      "Kashmir tour packages",
      "Odisha heritage tour packages",
      "Rajasthan royal tour packages",
      "Kerala & Himachal holiday packages",
    ],
    longTailKeywords: [
      "compare domestic India tour packages by duration and budget",
      "handcrafted private tour packages in Kashmir Odisha and Rajasthan",
    ],
    supportingKeywords: [
      "verified hotel stays",
      "private airport transfers",
      "customizable domestic itineraries",
      "transparent per person tour pricing",
    ],
    searchIntent: ["Commercial Investigation", "Transactional"],
    targetAudience: [
      "Travelers comparing multi-day itineraries and per-person prices",
      "Couples and families ready to shortlist a state-specific holiday",
    ],
    relatedQuestions: [
      "How many days are ideal for a Kashmir, Odisha, or Rajasthan tour?",
      "Are hotels, meals, and private transfers included in listed package prices?",
      "Can I request custom dates or upgrade hotel categories?",
    ],
    semanticEntities: [
      "Kashmir Winter Packages",
      "Odisha Cultural Circuits",
      "Rajasthan Heritage Tours",
      "Kerala Backwaters",
      "Himachal Hill Stations",
      "Meghalaya Waterfalls",
    ],
    internalLinkingTargets: [
      { href: "/", anchorText: "Home", relationship: "parent" },
      { href: "/tours/4-night-5-days-kashmir-paradise-tour", anchorText: "4N/5D Kashmir Paradise Tour", relationship: "child" },
      { href: "/tours/6-night-7-days-grand-kashmir-winter-discovery", anchorText: "6N/7D Grand Kashmir Winter Discovery", relationship: "child" },
      { href: "/tours/odisha-golden-triangle-tour", anchorText: "Odisha Golden Triangle Tour", relationship: "child" },
      { href: "/tours/complete-odisha-tour", anchorText: "13N/14D Complete Odisha Cultural Tour", relationship: "child" },
      { href: "/tours/rajasthan-royal-heritage-tour", anchorText: "Royal Rajasthan Heritage Explorer", relationship: "child" },
      { href: "/blog", anchorText: "Read Destination Planning Guides", relationship: "supporting" },
    ],
  },

  "/about": {
    route: "/about",
    pageName: "About Us",
    primaryKeyword: "TourTripHolidays domestic travel agency India",
    secondaryKeywords: [
      "trusted Indian tour operator",
      "customizable India holiday planners",
      "New Delhi domestic tour specialist",
    ],
    longTailKeywords: [
      "about TourTripHolidays domestic travel company for 28 Indian states",
      "transparent pricing domestic tour operator with 24/7 trip coordinator",
    ],
    supportingKeywords: [
      "curated domestic itineraries",
      "vetted accommodations",
      "dedicated travel assistance",
      "zero hidden charges",
    ],
    searchIntent: ["Navigational", "Commercial Investigation", "Informational"],
    targetAudience: [
      "Prospective customers verifying company credibility, support standards, and booking process",
    ],
    relatedQuestions: [
      "How do I book a tour package with TourTripHolidays?",
      "Can packages be customized for families or honeymoon couples?",
      "Are flights and train tickets included in the packages?",
      "What is your policy on transparent pricing?",
      "How will I receive support during my travel?",
    ],
    semanticEntities: [
      "TourTripHolidays",
      "New Delhi, India",
      "24/7 On-Trip Support",
      "Transparent Tour Pricing",
      "Domestic Holiday Specialist",
    ],
    internalLinkingTargets: [
      { href: "/", anchorText: "Home", relationship: "parent" },
      { href: "/packages", anchorText: "Browse Curated India Tour Packages", relationship: "commercial" },
      { href: "/blog", anchorText: "Explore Our India Travel Journal", relationship: "sibling" },
    ],
  },

  "/blog": {
    route: "/blog",
    pageName: "Travel Blog & Destination Guides",
    primaryKeyword: "India travel blog and destination guides",
    secondaryKeywords: [
      "domestic India travel tips",
      "Kashmir Kerala Rajasthan travel stories",
      "seasonal packing and sightseeing guides India",
    ],
    longTailKeywords: [
      "authentic domestic India travel guides itineraries and cultural tips",
      "best time to visit Indian Himalayan hill stations backwaters and forts",
    ],
    supportingKeywords: [
      "Himalayan Escapes",
      "Heritage & Culture",
      "Beach & Coastal",
      "Spiritual Journeys",
    ],
    searchIntent: ["Informational", "Commercial Investigation"],
    targetAudience: [
      "Researchers planning upcoming holidays across Indian hills, beaches, temples, and forts",
    ],
    relatedQuestions: [
      "When is the best season to visit Kashmir Dal Lake and snow valleys?",
      "What makes Kerala Alleppey houseboats unique for families and couples?",
      "Which historic forts and palaces are must-visit in Rajasthan?",
    ],
    semanticEntities: [
      "Dal Lake Srinagar",
      "Alleppey Backwaters",
      "Rajasthan Forts",
      "Himachal Pine Valleys",
      "Goa Coastline",
      "Varanasi Ganga Aarti",
    ],
    internalLinkingTargets: [
      { href: "/", anchorText: "Home", relationship: "parent" },
      { href: "/packages", anchorText: "View All India Tour Packages", relationship: "commercial" },
      { href: "/blog/exploring-dal-lake-snow-valleys-kashmir", anchorText: "Kashmir Dal Lake & Snow Valleys Guide", relationship: "child" },
      { href: "/blog/cruising-emerald-backwaters-kerala", anchorText: "Kerala Backwaters & Houseboat Guide", relationship: "child" },
      { href: "/blog/royal-heritage-forts-palaces-rajasthan", anchorText: "Rajasthan Forts & Palaces Guide", relationship: "child" },
    ],
  },
  "/destinations": {
    route: "/destinations",
    pageName: "Explore Indian Destinations",
    primaryKeyword: "India travel destinations",
    secondaryKeywords: [
      "domestic holiday destinations in India",
      "best states to visit in India",
      "Kashmir Odisha Rajasthan Kerala destinations",
    ],
    longTailKeywords: [
      "best places to visit in India by state and season",
      "curated Indian holiday destinations with tour packages",
    ],
    supportingKeywords: [
      "best time to visit",
      "local attractions",
      "state travel guides",
      "regional tour circuits",
    ],
    searchIntent: ["Informational", "Commercial Investigation"],
    targetAudience: [
      "Travelers comparing Indian states and regions before choosing a tour package",
    ],
    relatedQuestions: [
      "Which Indian destinations are best for winter snow, heritage forts, or backwaters?",
      "What is the best time to visit Kashmir, Odisha, Kerala, and Rajasthan?",
    ],
    semanticEntities: [
      "Jammu & Kashmir",
      "Odisha",
      "Rajasthan",
      "Kerala",
      "Himachal Pradesh",
      "Meghalaya",
    ],
    internalLinkingTargets: [
      { href: "/", anchorText: "Home", relationship: "parent" },
      { href: "/packages", anchorText: "Browse All Tour Packages", relationship: "commercial" },
      { href: "/blog", anchorText: "Read Destination Travel Guides", relationship: "supporting" },
    ],
  },
};

/**
 * Dynamic Keyword Mapping Generator for Individual Tour Detail Pages (`/tours/[slug]`)
 * Ensures zero keyword cannibalization by anchoring each tour to its exact duration + route + state.
 */
export function getTourKeywordMapping(tour: {
  name: string;
  slug: string;
  state?: string | null;
  category?: string;
  days: number;
  nights: number;
  route?: string | null;
}): PageKeywordMapping {
  const stateName = tour.state || "India";
  const durationLabel = `${tour.nights} nights ${tour.days} days`;

  return {
    route: `/tours/${tour.slug}`,
    pageName: tour.name,
    primaryKeyword: `${durationLabel} ${stateName} tour package`.toLowerCase(),
    secondaryKeywords: [
      `${stateName} ${tour.category || "holiday"} tour`,
      `book ${tour.name}`,
      `${stateName} sightseeing itinerary ${tour.days} days`,
    ],
    longTailKeywords: [
      `${durationLabel} ${stateName} tour package with hotel and private cab`,
      tour.route ? `${tour.route} ${tour.days} days tour itinerary` : `customizable ${stateName} tour package`,
    ],
    supportingKeywords: [
      "MAP meal plan",
      "airport pickup and drop",
      "verified hotel accommodation",
      "private sightseeing transfers",
    ],
    searchIntent: ["Transactional", "Commercial Investigation"],
    targetAudience: [
      `Travelers booking a ${durationLabel} trip to ${stateName}`,
    ],
    relatedQuestions: [
      `What is the day-by-day itinerary for ${tour.name}?`,
      `What inclusions and exclusions apply to this ${stateName} package?`,
      `Can I customize hotels or travel dates for ${tour.name}?`,
    ],
    semanticEntities: [stateName, tour.name, "TourTripHolidays", tour.category || "Domestic Tour"],
    internalLinkingTargets: [
      { href: "/packages", anchorText: "All Tour Packages", relationship: "parent" },
      {
        href: `/packages?search=${encodeURIComponent(stateName.toLowerCase())}`,
        anchorText: `More ${stateName} Tour Packages`,
        relationship: "sibling",
      },
      { href: "/blog", anchorText: "India Travel Guides", relationship: "supporting" },
    ],
  };
}
