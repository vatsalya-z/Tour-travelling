import { ImageSourcePropType } from "react-native";
import { APP_CONFIG } from "./config";

/**
 * Bundled images synced directly from `apps/web/public/images/`
 * so all website/Supabase `/images/...` paths render natively at 60fps
 * on Android, iOS, and Web without broken relative URLs.
 */
export const PUBLIC_IMAGES = {
  // Hero, Auth & Promotional Banners
  authBanner: require("../../assets/public-images/auth/tour-travel-banner.jpg"),
  heroMobile: require("../../assets/public-images/hero/hero-mobile.jpg"),
  ctaMountains: require("../../assets/public-images/banners/cta-mountains.jpg"),
  whyChoose: require("../../assets/public-images/banners/why-choose.jpg"),

  // State / Region Hero Banners
  heroKashmir: require("../../assets/public-images/packages/packages-hero-kashmir.jpg"),
  heroOdisha: require("../../assets/public-images/packages/packages-hero-odisha.jpg"),
  heroRajasthan: require("../../assets/public-images/packages/packages-hero-rajasthan.jpg"),

  // Destinations
  destKashmir: require("../../assets/public-images/packages/kashmir-4n5d-cover.webp"),
  destOdisha: require("../../assets/public-images/packages/odisha-golden-triangle-hd.webp"),
  destRajasthan: require("../../assets/public-images/packages/rajasthan-royal-cover.webp"),
  destHimachal: require("../../assets/public-images/destinations/himachal.jpg"),
  destUttarakhand: require("../../assets/public-images/destinations/uttarakhand.jpg"),
  destKerala: require("../../assets/public-images/destinations/kerala.jpg"),
  destGoa: require("../../assets/public-images/destinations/goa.jpg"),
  destTamilNadu: require("../../assets/public-images/destinations/tamil-nadu.jpg"),
  destAssam: require("../../assets/public-images/destinations/assam.jpg"),
  destAllStates: require("../../assets/public-images/destinations/all-states.jpg"),

  // Travel Themes
  themeMountain: require("../../assets/public-images/about/mountain-escape.webp"),
  themeCultural: require("../../assets/public-images/about/cultural-experience.webp"),
  themeAdventure: require("../../assets/public-images/about/adventure-travel.webp"),
  themeWildlife: require("../../assets/public-images/about/wildlife-nature.webp"),
  themeSpiritual: require("../../assets/public-images/about/spiritual-journey.webp"),
  themeBeach: require("../../assets/public-images/about/beach-destination.webp"),

  // Testimonials
  travelerAmit: require("../../assets/public-images/testimonials/amit.jpg"),
  travelerPriya: require("../../assets/public-images/testimonials/priya.jpg"),
  travelerRahul: require("../../assets/public-images/testimonials/rahul.jpg"),
} as const;

const PATH_TO_BUNDLED_ASSET: Record<string, ImageSourcePropType> = {
  "/images/auth/tour-travel-banner.jpg": PUBLIC_IMAGES.authBanner,
  "/images/hero/hero-mobile.jpg": PUBLIC_IMAGES.heroMobile,
  "/images/hero/hero-mobile.webp": PUBLIC_IMAGES.heroMobile,
  "/images/banners/cta-mountains.jpg": PUBLIC_IMAGES.ctaMountains,
  "/images/banners/why-choose.jpg": PUBLIC_IMAGES.whyChoose,

  // Destination Paths
  "/images/destinations/kashmir.jpg": PUBLIC_IMAGES.destKashmir,
  "/images/destinations/odisha.jpg": PUBLIC_IMAGES.destOdisha,
  "/images/destinations/odisha.webp": PUBLIC_IMAGES.destOdisha,
  "/images/destinations/rajasthan.jpg": PUBLIC_IMAGES.destRajasthan,
  "/images/destinations/rajasthan.webp": PUBLIC_IMAGES.destRajasthan,
  "/images/destinations/himachal.jpg": PUBLIC_IMAGES.destHimachal,
  "/images/destinations/uttarakhand.jpg": PUBLIC_IMAGES.destUttarakhand,
  "/images/destinations/kerala.jpg": PUBLIC_IMAGES.destKerala,
  "/images/destinations/goa.jpg": PUBLIC_IMAGES.destGoa,
  "/images/destinations/tamil-nadu.jpg": PUBLIC_IMAGES.destTamilNadu,
  "/images/destinations/assam.jpg": PUBLIC_IMAGES.destAssam,
  "/images/destinations/all-states.jpg": PUBLIC_IMAGES.destAllStates,

  // State Heroes
  "/images/packages/packages-hero-kashmir.jpg": PUBLIC_IMAGES.heroKashmir,
  "/images/packages/packages-hero-kashmir.webp": PUBLIC_IMAGES.heroKashmir,
  "/images/packages/packages-hero-odisha.jpg": PUBLIC_IMAGES.heroOdisha,
  "/images/packages/packages-hero-odisha.webp": PUBLIC_IMAGES.heroOdisha,
  "/images/packages/packages-hero-rajasthan.jpg": PUBLIC_IMAGES.heroRajasthan,
  "/images/packages/packages-hero-rajasthan.webp": PUBLIC_IMAGES.heroRajasthan,

  // Kashmir Package Images
  "/images/packages/kashmir-4n5d-cover.webp": require("../../assets/public-images/packages/kashmir-4n5d-cover.webp"),
  "/images/packages/kashmir-4n5d-cover.jpg": require("../../assets/public-images/packages/kashmir-4n5d-cover.webp"),
  "/images/packages/kashmir-luxury-cover.jpg": require("../../assets/public-images/packages/kashmir-4n5d-cover.webp"),
  "/images/packages/kashmir.jpg": require("../../assets/public-images/packages/kashmir-4n5d-cover.webp"),
  "/images/packages/kashmir-5n6d-cover.webp": require("../../assets/public-images/packages/kashmir-5n6d-cover.webp"),
  "/images/packages/kashmir-5n6d-cover.jpg": require("../../assets/public-images/packages/kashmir-5n6d-cover.webp"),
  "/images/packages/kashmir-6n7d-cover.webp": require("../../assets/public-images/packages/kashmir-6n7d-cover.webp"),
  "/images/packages/kashmir-6n7d-cover.jpg": require("../../assets/public-images/packages/kashmir-6n7d-cover.webp"),
  "/images/packages/kashmir-dal-lake-winter.webp": require("../../assets/public-images/packages/kashmir-dal-lake-winter.webp"),
  "/images/packages/kashmir-dal-lake-winter.jpg": require("../../assets/public-images/packages/kashmir-dal-lake-winter.webp"),
  "/images/packages/kashmir-doodhpathri-snow.webp": require("../../assets/public-images/packages/kashmir-doodhpathri-snow.webp"),
  "/images/packages/kashmir-doodhpathri-snow.jpg": require("../../assets/public-images/packages/kashmir-doodhpathri-snow.webp"),
  "/images/packages/kashmir-gulmarg-gondola-snow.webp": require("../../assets/public-images/packages/kashmir-gulmarg-gondola-snow.webp"),
  "/images/packages/kashmir-gulmarg-gondola-snow.jpg": require("../../assets/public-images/packages/kashmir-gulmarg-gondola-snow.webp"),
  "/images/packages/kashmir-houseboat-winter.webp": require("../../assets/public-images/packages/kashmir-houseboat-winter.webp"),
  "/images/packages/kashmir-houseboat-winter.jpg": require("../../assets/public-images/packages/kashmir-houseboat-winter.webp"),
  "/images/packages/kashmir-pahalgam-valley-winter.webp": require("../../assets/public-images/packages/kashmir-pahalgam-valley-winter.webp"),
  "/images/packages/kashmir-pahalgam-valley-winter.jpg": require("../../assets/public-images/packages/kashmir-pahalgam-valley-winter.webp"),
  "/images/packages/kashmir-sonamarg-glacier-winter.webp": require("../../assets/public-images/packages/kashmir-sonamarg-glacier-winter.webp"),
  "/images/packages/kashmir-sonamarg-glacier-winter.jpg": require("../../assets/public-images/packages/kashmir-sonamarg-glacier-winter.webp"),

  // Odisha Package Images
  "/images/packages/odisha-golden-triangle-hd.webp": require("../../assets/public-images/packages/odisha-golden-triangle-hd.webp"),
  "/images/packages/odisha-golden-triangle-cover.webp": require("../../assets/public-images/packages/odisha-golden-triangle-hd.webp"),
  "/images/packages/odisha-golden-triangle-cover.jpg": require("../../assets/public-images/packages/odisha-golden-triangle-hd.webp"),
  "/images/packages/odisha-art-craft-hd.webp": require("../../assets/public-images/packages/odisha-art-craft-hd.webp"),
  "/images/packages/odisha-art-craft-cover.webp": require("../../assets/public-images/packages/odisha-art-craft-hd.webp"),
  "/images/packages/odisha-art-craft-cover.jpg": require("../../assets/public-images/packages/odisha-art-craft-hd.webp"),
  "/images/packages/odisha-textile-hd.webp": require("../../assets/public-images/packages/odisha-textile-hd.webp"),
  "/images/packages/odisha-textile-cover.webp": require("../../assets/public-images/packages/odisha-textile-hd.webp"),
  "/images/packages/odisha-textile-cover.jpg": require("../../assets/public-images/packages/odisha-textile-hd.webp"),
  "/images/packages/odisha-tribal-hd.webp": require("../../assets/public-images/packages/odisha-tribal-hd.webp"),
  "/images/packages/odisha-tribal-cover.webp": require("../../assets/public-images/packages/odisha-tribal-hd.webp"),
  "/images/packages/odisha-tribal-cover.jpg": require("../../assets/public-images/packages/odisha-tribal-hd.webp"),
  "/images/packages/odisha-wildlife-hd.webp": require("../../assets/public-images/packages/odisha-wildlife-hd.webp"),
  "/images/packages/odisha-wildlife-cover.webp": require("../../assets/public-images/packages/odisha-wildlife-hd.webp"),
  "/images/packages/odisha-wildlife-cover.jpg": require("../../assets/public-images/packages/odisha-wildlife-hd.webp"),
  "/images/packages/odisha-grand-heritage-cover.webp": require("../../assets/public-images/packages/odisha-grand-heritage-cover.webp"),
  "/images/packages/odisha-grand-heritage-cover.jpg": require("../../assets/public-images/packages/odisha-grand-heritage-cover.webp"),
  "/images/packages/odisha-konark-wheel.webp": require("../../assets/public-images/packages/odisha-konark-wheel.webp"),
  "/images/packages/odisha-pattachitra-art.webp": require("../../assets/public-images/packages/odisha-pattachitra-art.webp"),
  "/images/packages/odisha-pipili-applique.webp": require("../../assets/public-images/packages/odisha-pipili-applique.webp"),
  "/images/packages/odisha-dhokra-craft.webp": require("../../assets/public-images/packages/odisha-dhokra-craft.webp"),
  "/images/packages/odisha-sambalpuri-ikat.webp": require("../../assets/public-images/packages/odisha-sambalpuri-ikat.webp"),
  "/images/packages/odisha-sambalpuri-pallu.webp": require("../../assets/public-images/packages/odisha-sambalpuri-ikat.webp"),
  "/images/packages/odisha-deomali-hills.webp": require("../../assets/public-images/packages/odisha-deomali-hills.webp"),
  "/images/packages/odisha-tribal-motifs.webp": require("../../assets/public-images/packages/odisha-tribal-hd.webp"),
  "/images/packages/odisha-temples-heritage.webp": require("../../assets/public-images/packages/odisha-golden-triangle-hd.webp"),
  "/images/packages/odisha-mangalajodi-wetland.webp": require("../../assets/public-images/packages/odisha-mangalajodi-wetland.webp"),
  "/images/packages/odisha-chilika-boats.webp": require("../../assets/public-images/packages/odisha-chilika-boats.webp"),
  "/images/packages/odisha-bhitarkanika-mangroves.webp": require("../../assets/public-images/packages/odisha-bhitarkanika-mangroves.webp"),

  // Other States Package Images
  "/images/packages/rajasthan-royal-cover.webp": require("../../assets/public-images/packages/rajasthan-royal-cover.webp"),
  "/images/packages/rajasthan-royal-cover.jpg": require("../../assets/public-images/packages/rajasthan-royal-cover.webp"),
  "/images/packages/rajasthan.jpg": require("../../assets/public-images/packages/rajasthan-royal-cover.webp"),
  "/images/packages/himachal.jpg": require("../../assets/public-images/packages/himachal.jpg"),
  "/images/packages/himachal-luxury-cover.jpg": require("../../assets/public-images/packages/himachal.jpg"),
  "/images/packages/kerala-backwaters-munnar-cover.webp": require("../../assets/public-images/packages/kerala-backwaters-munnar-cover.webp"),
  "/images/packages/kerala.jpg": require("../../assets/public-images/packages/kerala-backwaters-munnar-cover.webp"),
  "/images/packages/goa.jpg": require("../../assets/public-images/packages/goa.jpg"),
};

export function resolveStateFallbackImage(
  hint?: string | null
): ImageSourcePropType {
  const lower = (hint || "").toLowerCase();
  if (lower.includes("kashmir") || lower.includes("srinagar") || lower.includes("gulmarg")) {
    return PATH_TO_BUNDLED_ASSET["/images/packages/kashmir-4n5d-cover.webp"];
  }
  if (lower.includes("odisha") || lower.includes("odissa") || lower.includes("puri")) {
    return PATH_TO_BUNDLED_ASSET["/images/packages/odisha-golden-triangle-hd.webp"];
  }
  if (lower.includes("rajasthan") || lower.includes("jaipur") || lower.includes("udaipur")) {
    return PATH_TO_BUNDLED_ASSET["/images/packages/rajasthan-royal-cover.webp"];
  }
  if (lower.includes("himachal") || lower.includes("manali") || lower.includes("shimla")) {
    return PATH_TO_BUNDLED_ASSET["/images/packages/himachal.jpg"];
  }
  if (lower.includes("meghalaya") || lower.includes("assam") || lower.includes("shillong")) {
    return PUBLIC_IMAGES.destAssam;
  }
  if (lower.includes("kerala") || lower.includes("munnar")) {
    return PUBLIC_IMAGES.destKerala;
  }
  if (lower.includes("goa")) {
    return PUBLIC_IMAGES.destGoa;
  }
  if (lower.includes("uttarakhand")) {
    return PUBLIC_IMAGES.destUttarakhand;
  }
  if (lower.includes("tamil")) {
    return PUBLIC_IMAGES.destTamilNadu;
  }
  return PUBLIC_IMAGES.heroMobile;
}

export function resolvePublicOrRemoteImage(
  rawUrl?: string | null,
  fallbackHint?: string | null
): ImageSourcePropType {
  const clean = (rawUrl || "").trim();
  if (!clean) {
    return resolveStateFallbackImage(fallbackHint);
  }

  // Strip query params when matching local public assets
  const pathOnly = clean.split("?")[0];
  if (PATH_TO_BUNDLED_ASSET[pathOnly]) {
    return PATH_TO_BUNDLED_ASSET[pathOnly];
  }

  if (clean.startsWith("https://") || clean.startsWith("http://")) {
    return { uri: clean };
  }

  if (clean.startsWith("/")) {
    return { uri: `${APP_CONFIG.siteUrl}${clean}` };
  }

  return resolveStateFallbackImage(fallbackHint || clean);
}

export function resolveDestinationHeroImage(
  nameOrState?: string | null,
  coverUrl?: string | null
): ImageSourcePropType {
  const lower = (nameOrState || "").toLowerCase();
  if (lower.includes("kashmir")) return PUBLIC_IMAGES.destKashmir;
  if (lower.includes("odisha") || lower.includes("odissa")) return PUBLIC_IMAGES.destOdisha;
  if (lower.includes("rajasthan")) return PUBLIC_IMAGES.destRajasthan;
  return resolvePublicOrRemoteImage(coverUrl, nameOrState);
}

export function resolveCategoryThemeImage(
  categoryName: string
): ImageSourcePropType {
  const lower = categoryName.toLowerCase();
  if (lower.includes("himalayan") || lower.includes("mountain") || lower.includes("family")) {
    return PUBLIC_IMAGES.themeMountain;
  }
  if (lower.includes("wildlife") || lower.includes("nature") || lower.includes("tribal")) {
    return PUBLIC_IMAGES.themeWildlife;
  }
  if (lower.includes("adventure")) {
    return PUBLIC_IMAGES.themeAdventure;
  }
  if (lower.includes("spiritual")) {
    return PUBLIC_IMAGES.themeSpiritual;
  }
  if (lower.includes("beach") || lower.includes("coastal")) {
    return PUBLIC_IMAGES.themeBeach;
  }
  return PUBLIC_IMAGES.themeCultural;
}
