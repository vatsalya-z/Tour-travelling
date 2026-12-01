import {
  BLOG_TO_TOUR_LINKS,
  HUB_INTERNAL_LINKS,
  InternalLinkItem,
} from "@/data/seo/internalLinkMap";
import { CONTENT_CLUSTERS } from "@/data/seo/contentClusters";

/**
 * Returns contextual commercial tour package links for a given blog article slug or category.
 */
export function getToursForBlog(slug: string, category?: string | null): InternalLinkItem[] {
  if (BLOG_TO_TOUR_LINKS[slug]) {
    return BLOG_TO_TOUR_LINKS[slug];
  }

  const cat = (category || "").toLowerCase();
  if (cat.includes("himalaya") || cat.includes("mountain")) {
    return BLOG_TO_TOUR_LINKS["exploring-dal-lake-snow-valleys-kashmir"];
  }
  if (cat.includes("beach") || cat.includes("coastal")) {
    return BLOG_TO_TOUR_LINKS["cruising-emerald-backwaters-kerala"];
  }
  if (cat.includes("heritage") || cat.includes("culture") || cat.includes("spiritual")) {
    return BLOG_TO_TOUR_LINKS["royal-heritage-forts-palaces-rajasthan"];
  }

  return HUB_INTERNAL_LINKS.slice(0, 3);
}

/**
 * Returns relevant blog guide links for a given tour state/destination to reinforce topical silos.
 */
export function getRelatedGuidesForDestination(stateOrDest?: string | null): InternalLinkItem[] {
  const s = (stateOrDest || "").toLowerCase();

  if (s.includes("kashmir") || s.includes("jammu") || s.includes("srinagar")) {
    return [
      {
        title: "Exploring the Magical Dal Lake and Snow Valleys of Kashmir",
        href: "/blog/exploring-dal-lake-snow-valleys-kashmir",
        description: "Seasonal travel guide covering Dal Lake Shikaras, Gulmarg Gondola phases, and winter packing.",
        badge: "Kashmir Guide",
      },
      {
        title: "Unwinding in Himachal: Pine Forests, Mountain Passes & Serene Vistas",
        href: "/blog/unwinding-in-himachal-pine-forests-passes",
        description: "Compare Western Himalayan mountain retreats across Shimla, Manali, and alpine passes.",
        badge: "Himalayan Guide",
      },
    ];
  }

  if (s.includes("himachal") || s.includes("manali") || s.includes("shimla")) {
    return [
      {
        title: "Unwinding in Himachal: Pine Forests, Mountain Passes & Serene Vistas",
        href: "/blog/unwinding-in-himachal-pine-forests-passes",
        description: "Essential road-trip and hill-station guide for Himachal Pradesh.",
        badge: "Himachal Guide",
      },
      {
        title: "Exploring the Magical Dal Lake and Snow Valleys of Kashmir",
        href: "/blog/exploring-dal-lake-snow-valleys-kashmir",
        description: "Discover houseboat stays and snow adventures in neighboring Kashmir.",
        badge: "Kashmir Guide",
      },
    ];
  }

  if (s.includes("rajasthan") || s.includes("jaipur") || s.includes("udaipur")) {
    return [
      {
        title: "Royal Heritage: Magnificent Forts, Palaces & Desert Nights of Rajasthan",
        href: "/blog/royal-heritage-forts-palaces-rajasthan",
        description: "Architectural highlights and travel tips for Jaipur, Jodhpur, and Udaipur.",
        badge: "Rajasthan Guide",
      },
      {
        title: "Spiritual Serenity: Timeless Ghats and Sacred Evening Aarti in Varanasi",
        href: "/blog/spiritual-serenity-timeless-ghats-varanasi",
        description: "Explore North India's timeless cultural and spiritual traditions.",
        badge: "Cultural Guide",
      },
    ];
  }

  if (s.includes("kerala") || s.includes("munnar") || s.includes("alleppey")) {
    return [
      {
        title: "Cruising the Emerald Backwaters and Coconut Lagoons of Kerala",
        href: "/blog/cruising-emerald-backwaters-kerala",
        description: "What to expect on a traditional Alleppey houseboat and Munnar tea estate holiday.",
        badge: "Kerala Guide",
      },
      {
        title: "Coastal Charm: Sun-Kissed Beaches, Historic Chapels & Sunsets in Goa",
        href: "/blog/coastal-charm-beaches-sunsets-goa",
        description: "Coastal travel inspiration along India's scenic western shoreline.",
        badge: "Coastal Guide",
      },
    ];
  }

  return [
    {
      title: "Spiritual Serenity: Timeless Ghats and Sacred Evening Aarti in Varanasi",
      href: "/blog/spiritual-serenity-timeless-ghats-varanasi",
      description: "Discover sacred temple heritage, cultural rituals, and timeless Indian traditions.",
      badge: "Heritage Guide",
    },
    {
      title: "Exploring the Magical Dal Lake and Snow Valleys of Kashmir",
      href: "/blog/exploring-dal-lake-snow-valleys-kashmir",
      description: "Plan an unforgettable Himalayan escape with houseboats and mountain meadows.",
      badge: "Mountain Guide",
    },
  ];
}

export { HUB_INTERNAL_LINKS, CONTENT_CLUSTERS };
