
export interface TopicCluster {
  id: string;
  name: string;
  region: string;
  pillarHref: string;
  summary: string;
  tourSlugs: string[];
  blogSlugs: string[];
  entities: string[];
}

export const CONTENT_CLUSTERS: TopicCluster[] = [
  {
    id: "kashmir-himalayas",
    name: "Kashmir & Western Himalayan Escapes",
    region: "North India",
    pillarHref: "/packages?search=kashmir",
    summary:
      "Snow-draped Himalayan valleys, Dal Lake houseboats, Gulmarg Gondola rides, Sonamarg glaciers, Pahalgam pine meadows, and Shimla-Manali hill circuits.",
    tourSlugs: [
      "4-night-5-days-kashmir-paradise-tour",
      "5-night-6-days-jammu-to-jammu-kashmir-tour",
      "6-night-7-days-grand-kashmir-winter-discovery",
      "enchanting-himachal-manali-shimla",
    ],
    blogSlugs: [
      "exploring-dal-lake-snow-valleys-kashmir",
      "unwinding-in-himachal-pine-forests-passes",
    ],
    entities: [
      "Srinagar Dal Lake",
      "Gulmarg Gondola",
      "Sonamarg Thajiwas Glacier",
      "Pahalgam Lidder Valley",
      "Doodhpathri",
      "Manali Solang Valley",
      "Shimla Kufri",
    ],
  },
  {
    id: "odisha-heritage-nature",
    name: "Odisha Cultural, Craft, Tribal & Wetland Circuits",
    region: "East India",
    pillarHref: "/packages?search=odisha",
    summary:
      "UNESCO Konark Sun Temple, Shree Jagannath Puri, Bhubaneswar Kalinga architecture, Raghurajpur Pattachitra crafts, Sambalpuri Ikat handlooms, Chilika Lake, and Bhitarkanika mangroves.",
    tourSlugs: [
      "odisha-golden-triangle-tour",
      "odisha-art-craft-tour",
      "odisha-textile-tour",
      "odisha-tribal-tour",
      "odisha-wildlife-tour",
      "complete-odisha-tour",
    ],
    blogSlugs: [
      "spiritual-serenity-timeless-ghats-varanasi",
    ],
    entities: [
      "Bhubaneswar Lingaraj Temple",
      "Puri Jagannath Temple",
      "Konark Sun Temple",
      "Raghurajpur Heritage Crafts Village",
      "Chilika Lagoon & Mangalajodi",
      "Bhitarkanika National Park",
      "Sambalpur & Bargarh Ikat",
    ],
  },
  {
    id: "rajasthan-royal-heritage",
    name: "Royal Rajasthan Forts, Palaces & Desert Culture",
    region: "West & North-West India",
    pillarHref: "/packages?search=rajasthan",
    summary:
      "Imperial Rajputana citadels across Jaipur's Amber Fort, Jodhpur's Mehrangarh Fort, and Udaipur's Lake Pichola palaces with curated heritage stays.",
    tourSlugs: [
      "rajasthan-royal-heritage-tour",
    ],
    blogSlugs: [
      "royal-heritage-forts-palaces-rajasthan",
    ],
    entities: [
      "Jaipur Pink City & Amber Fort",
      "Hawa Mahal",
      "Jodhpur Mehrangarh Fort",
      "Udaipur City Palace",
      "Lake Pichola Boat Cruise",
    ],
  },
  {
    id: "coastal-backwaters-northeast",
    name: "Kerala Backwaters, Coastal Goa & Northeast Nature",
    region: "South, West Coast & Northeast India",
    pillarHref: "/packages?search=kerala",
    summary:
      "Munnar tea gardens, Thekkady spice hills, Alleppey kettuvallam houseboats, Goa sunset beaches, and Meghalaya's living root bridges and waterfalls.",
    tourSlugs: [
      "kerala-backwaters-and-munnar",
      "meghalaya-living-roots-waterfalls",
    ],
    blogSlugs: [
      "cruising-emerald-backwaters-kerala",
      "coastal-charm-beaches-sunsets-goa",
    ],
    entities: [
      "Munnar Tea Estates",
      "Alleppey Houseboat Cruise",
      "Periyar Wildlife Sanctuary",
      "Cherrapunji & Nohkalikai Falls",
      "Dawki Umngot River",
      "Goa Arabian Sea Coastline",
    ],
  },
];
