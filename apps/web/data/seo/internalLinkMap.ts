
export interface InternalLinkItem {
  title: string;
  href: string;
  description: string;
  badge?: string;
}

export const HUB_INTERNAL_LINKS: InternalLinkItem[] = [
  {
    title: "All India Tour Packages",
    href: "/packages",
    description: "Compare handcrafted multi-day itineraries across Kashmir, Odisha, Rajasthan, Kerala, Himachal & Meghalaya.",
    badge: "Tour Catalog",
  },
  {
    title: "Kashmir Winter & Valley Tours",
    href: "/packages?search=kashmir",
    description: "Explore 4N/5D, 5N/6D, and 6N/7D Srinagar, Gulmarg, Sonamarg, Pahalgam & Dal Lake houseboat packages.",
    badge: "Jammu & Kashmir",
  },
  {
    title: "Odisha Heritage, Craft & Nature Tours",
    href: "/packages?search=odisha",
    description: "Discover Bhubaneswar, Puri, Konark Golden Triangle, Pattachitra artisan villages, handloom & wildlife circuits.",
    badge: "Odisha",
  },
  {
    title: "Royal Rajasthan Fort & Palace Tours",
    href: "/packages?search=rajasthan",
    description: "Experience Jaipur, Jodhpur, and Udaipur heritage palaces, bustling bazaars, and regal architecture.",
    badge: "Rajasthan",
  },
  {
    title: "About TourTripHolidays",
    href: "/about",
    description: "Meet our domestic travel specialists and learn about our transparent pricing and 24/7 trip support.",
    badge: "Company",
  },
  {
    title: "India Travel Blog & Guides",
    href: "/blog",
    description: "Read seasonal travel tips, cultural insights, and destination guides across Incredible India.",
    badge: "Travel Guides",
  },
];

/**
 * Maps blog categories / slugs to commercially relevant tour packages
 * so every informational article passes contextual link equity to matching tours.
 */
export const BLOG_TO_TOUR_LINKS: Record<string, InternalLinkItem[]> = {
  "exploring-dal-lake-snow-valleys-kashmir": [
    {
      title: "4 Nights / 5 Days Kashmir Paradise Tour",
      href: "/tours/4-night-5-days-kashmir-paradise-tour",
      description: "Dal Lake houseboat, 1-hour Shikara ride, Gulmarg Gondola, Sonamarg & Pahalgam with private cab.",
      badge: "From ₹10,500",
    },
    {
      title: "6 Nights / 7 Days Grand Kashmir Winter Discovery",
      href: "/tours/6-night-7-days-grand-kashmir-winter-discovery",
      description: "Extended winter snow itinerary covering Gulmarg, Srinagar, Pahalgam, and offbeat Doodhpathri.",
      badge: "From ₹16,500",
    },
    {
      title: "5 Nights / 6 Days Jammu to Jammu Kashmir Tour",
      href: "/tours/5-night-6-days-jammu-to-jammu-kashmir-tour",
      description: "Complete round-trip Kashmir valley package starting and ending at Jammu railway/airport hub.",
      badge: "From ₹17,250",
    },
  ],
  "cruising-emerald-backwaters-kerala": [
    {
      title: "5 Nights / 6 Days Kerala God's Own Country Tour",
      href: "/tours/kerala-backwaters-and-munnar",
      description: "Munnar misty tea hills, Thekkady spice plantations, and private Alleppey houseboat cruise.",
      badge: "From ₹18,499",
    },
    {
      title: "Explore All Coastal & Nature Packages",
      href: "/packages",
      description: "Browse customizable family and honeymoon itineraries across South and East India.",
      badge: "All Packages",
    },
  ],
  "royal-heritage-forts-palaces-rajasthan": [
    {
      title: "Royal Rajasthan Heritage & Forts Explorer (5N/6D)",
      href: "/tours/rajasthan-royal-heritage-tour",
      description: "Jaipur Amber Fort, Jodhpur Mehrangarh Citadel, and Udaipur Lake Pichola boat cruise.",
      badge: "From ₹21,999",
    },
    {
      title: "Browse All Rajasthan Tour Packages",
      href: "/packages?search=rajasthan",
      description: "View customizable Rajasthan fort, desert, and family heritage holidays.",
      badge: "Rajasthan Hub",
    },
  ],
  "unwinding-in-himachal-pine-forests-passes": [
    {
      title: "5 Nights / 6 Days Enchanting Himachal Tour (Manali & Shimla)",
      href: "/tours/enchanting-himachal-manali-shimla",
      description: "Shimla Mall Road, Kufri snow viewpoints, Kullu valley, and Solang adventure meadows.",
      badge: "From ₹15,499",
    },
    {
      title: "4 Nights / 5 Days Kashmir Paradise Tour",
      href: "/tours/4-night-5-days-kashmir-paradise-tour",
      description: "Compare Himachal with Srinagar, Gulmarg, and Pahalgam snow valleys.",
      badge: "From ₹10,500",
    },
  ],
  "coastal-charm-beaches-sunsets-goa": [
    {
      title: "Odisha Wildlife, Wetland & Coastal Nature Tour",
      href: "/tours/odisha-wildlife-tour",
      description: "Explore Chilika lagoon, Bhitarkanika mangroves, and serene eastern coastlines.",
      badge: "Custom Quote",
    },
    {
      title: "5 Nights / 6 Days Kerala Backwaters & Munnar",
      href: "/tours/kerala-backwaters-and-munnar",
      description: "Combine tropical palms, tranquil lagoons, and hill-station greenery.",
      badge: "From ₹18,499",
    },
  ],
  "spiritual-serenity-timeless-ghats-varanasi": [
    {
      title: "Odisha Golden Triangle & Heritage Experience",
      href: "/tours/odisha-golden-triangle-tour",
      description: "Sacred Shree Jagannath Puri, Bhubaneswar Lingaraj temples, and UNESCO Konark Sun Temple.",
      badge: "4N / 5D",
    },
    {
      title: "Grand Odisha Complete Heritage & Culture Tour",
      href: "/tours/complete-odisha-tour",
      description: "Comprehensive 14-day spiritual, temple, artisan village, and nature journey.",
      badge: "13N / 14D",
    },
  ],
};
