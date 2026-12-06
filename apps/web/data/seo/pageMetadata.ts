
export const SITE_CONFIG = {
  name: "TourTripHolidays",
  legalName: "TourTripHolidays.com",
  domain: "tourtripholidays.com",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://tourtripholidays.com").replace(/\/+$/, ""),
  tagline: "Domestic Tour Packages for All 28 States of India",
  description:
    "Explore Incredible India with TourTripHolidays. Handcrafted, customizable domestic tour packages across all 28 states with verified stays, private transfers, transparent pricing, and 24/7 on-trip support.",
  industry: "Travel Agency & Domestic Tour Operator",
  phone: "+91 98765 43210",
  phoneRaw: "+919876543210",
  whatsappUrl:
    "https://wa.me/919876543210?text=Hello%20TourTripHolidays%2C%20I%20would%20like%20to%20enquire%20about%20a%20tour%20package.",
  email: "info@tourtripholidays.com",
  address: {
    addressLocality: "New Delhi",
    addressRegion: "Delhi",
    addressCountry: "IN",
    display: "New Delhi, India",
  },
  areaServed: "All 28 States and Union Territories of India",
  locale: "en_IN",
  language: "en-IN",
  themeColor: "#082B50",
  defaultOgImage: "/images/hero/hero-desktop.webp",
  socialProfiles: [
    "https://wa.me/919876543210",
  ],
} as const;

export interface StaticPageSeoConfig {
  path: string;
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  ogImageAlt: string;
  indexable: boolean;
}

export const STATIC_PAGE_METADATA: Record<string, StaticPageSeoConfig> = {
  home: {
    path: "/",
    title: "TourTripHolidays | Customizable Domestic Tour Packages Across India",
    description:
      "Plan unforgettable holidays across all 28 states of India with TourTripHolidays. Explore Kashmir, Odisha & Rajasthan tour packages with verified hotels, private cabs & 24/7 support.",
    keywords: [
      "domestic tour packages India",
      "India holiday packages",
      "customizable India tour packages",
      "Kashmir tour packages",
      "Odisha tour packages",
      "Rajasthan tour packages",
      "Himachal tour packages",
      "TourTripHolidays",
    ],
    ogImage: "/images/hero/hero-desktop.webp",
    ogImageAlt: "Explore Incredible India with TourTripHolidays - Domestic Tour Packages",
    indexable: true,
  },
  packages: {
    path: "/packages",
    title: "India Tour Packages | Kashmir, Odisha & Rajasthan Tours | TourTripHolidays",
    description:
      "Browse handcrafted domestic tour packages across India. Compare multi-day itineraries, verified hotel stays, private sightseeing transfers, and transparent per-person pricing.",
    keywords: [
      "India tour packages",
      "Kashmir winter tour packages",
      "Odisha heritage tour packages",
      "Rajasthan royal fort tours",
      "family holiday packages India",
      "customizable domestic tours India",
    ],
    ogImage: "/images/packages/packages-hero-kashmir.webp",
    ogImageAlt: "Curated Domestic Tour Packages Across India - TourTripHolidays",
    indexable: true,
  },
  about: {
    path: "/about",
    title: "About TourTripHolidays | Trusted Domestic Travel Partner Across All 28 Indian States",
    description:
      "Learn how TourTripHolidays crafts personalized domestic holidays across India with vetted hotels, private chauffeur transfers, zero hidden costs, and 24/7 dedicated trip support.",
    keywords: [
      "about TourTripHolidays",
      "domestic travel agency New Delhi",
      "trusted tour operator India",
      "customized domestic holidays India",
    ],
    ogImage: "/images/about/about-hero-desktop.webp",
    ogImageAlt: "About TourTripHolidays - Domestic Travel Agency for All 28 States of India",
    indexable: true,
  },
  blog: {
    path: "/blog",
    title: "India Travel Blog & Destination Guides | Kashmir, Kerala, Rajasthan & Odisha | TourTripHolidays",
    description:
      "Read authentic India travel stories, destination planning guides, seasonal packing tips, and cultural itineraries for Kashmir, Kerala, Rajasthan, Himachal, Goa, Varanasi, and Odisha.",
    keywords: [
      "India travel blog",
      "domestic travel guides India",
      "Kashmir Dal Lake travel guide",
      "Kerala backwaters houseboat tips",
      "Rajasthan forts itinerary guide",
      "Varanasi Ganga Aarti guide",
    ],
    ogImage: "/images/blogs/blog-hero-banner.webp",
    ogImageAlt: "TourTripHolidays India Travel Journal and Destination Guides",
    indexable: true,
  },
  destinations: {
    path: "/destinations",
    title: "Explore Indian Holiday Destinations | Kashmir, Odisha & Rajasthan | TourTripHolidays",
    description:
      "Browse curated domestic travel destinations across India with TourTripHolidays. Discover top attractions, best seasons to visit, and custom tour packages.",
    keywords: [
      "India travel destinations",
      "domestic holiday destinations India",
      "Kashmir tourism guide",
      "Odisha heritage destinations",
      "Rajasthan tourist places",
      "TourTripHolidays",
    ],
    ogImage: "/images/hero/package-hero-section.png",
    ogImageAlt: "Explore Indian Holiday Destinations - TourTripHolidays",
    indexable: true,
  },
  myEnquiries: {
    path: "/my-enquiries",
    title: "My Trip Enquiries & Bookings | TourTripHolidays",
    description:
      "View and track your submitted tour package enquiries, custom travel quotes, and booking status with TourTripHolidays.",
    keywords: [],
    ogImage: "/images/hero/hero-desktop.webp",
    ogImageAlt: "TourTripHolidays Customer Dashboard",
    indexable: false,
  },
};


export const HOMEPAGE_FAQS = [
  {
    question: "Which destinations in India does TourTripHolidays cover?",
    answer:
      "TourTripHolidays plans domestic tour packages across all 28 states of India, including popular circuits in Jammu & Kashmir, Odisha, Rajasthan, Kerala, Himachal Pradesh, Uttarakhand, Goa, Meghalaya, Tamil Nadu, and Uttar Pradesh.",
  },
  {
    question: "What is included in TourTripHolidays tour packages?",
    answer:
      "Most curated land tour packages include verified hotel or houseboat stays, daily breakfast and dinner (MAP plan) or breakfast (CP plan) as specified, private air-conditioned transfers and sightseeing cabs, toll and parking charges, and 24/7 on-trip coordinator support.",
  },
  {
    question: "Can I customize travel dates, hotels, or sightseeing itineraries?",
    answer:
      "Yes. Every itinerary on TourTripHolidays can be personalized for families, honeymoon couples, solo travelers, or groups—adjusting travel dates, pickup cities, hotel star categories, and sightseeing pace with transparent itemized pricing.",
  },
  {
    question: "Are domestic flights or train tickets included in the package price?",
    answer:
      "Standard package prices cover ground arrangements from the designated arrival hub (such as Srinagar Airport, Bhubaneswar Airport, Jaipur, Delhi, or Kochi). Domestic flight and train booking assistance is available upon request during enquiry.",
  },
  {
    question: "How do I request a custom quote or book a tour package?",
    answer:
      "Click 'Plan Your Trip' or 'Get Best Quote' on any page, call +91 98765 43210, or message us on WhatsApp. Our destination specialists share a tailored day-by-day itinerary and transparent quote with zero hidden charges.",
  },
] as const;

export const PACKAGES_FAQS = [
  {
    question: "How can I filter or compare tour packages on TourTripHolidays?",
    answer:
      "Use the destination tabs (All Destinations, Jammu & Kashmir, Odisha, Rajasthan), duration filters, budget slider, or search bar to compare multi-day itineraries, inclusions, and starting per-person prices.",
  },
  {
    question: "Are hotel stays, meals, and sightseeing transfers included in every package?",
    answer:
      "Yes. All listed land packages specify exact hotel categories, meal plans (such as MAP breakfast & dinner or CP breakfast), private AC transfers, and guided sightseeing in the itinerary breakdown.",
  },
  {
    question: "Can I customize a package for my family, honeymoon, or group size?",
    answer:
      "Yes. Every package can be tailored to your preferred travel dates, arrival city, hotel category, and group size. Click 'Enquire' or 'Plan Your Trip' on any package card for a personalized quote.",
  },
  {
    question: "Why do some Odisha heritage and craft packages show 'Customizable Quote'?",
    answer:
      "Specialized artisan, handloom, tribal, and wildlife circuits in Odisha are tailored around weaving cluster schedules, seasonal birding windows, and group size, so our specialists provide an exact itemized quote on enquiry.",
  },
] as const;
