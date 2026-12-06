import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/data/seo/pageMetadata";

/**
 * Dynamic robots.txt Configuration for TourTripHolidays.
 * Allows search engine & AI answer crawlers on all public content, CSS, JS, and images,
 * while disallowing private user dashboards, admin routes, and internal API endpoints.
 */
export default function robots(): MetadataRoute.Robots {
  const siteUrl = SITE_CONFIG.url;

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/packages",
          "/tours/",
          "/destinations",
          "/destinations/",
          "/about",
          "/blog",
          "/images/",
          "/llms.txt",
          "/llms-full.txt",
        ],
        disallow: ["/api/", "/admin", "/admin/", "/my-enquiries"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
