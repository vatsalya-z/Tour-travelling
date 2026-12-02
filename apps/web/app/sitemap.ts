import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/data/seo/pageMetadata";
import { DEFAULT_TOURS } from "@/lib/tour-default-data";
import { getAllPublishedBlogs } from "@/lib/blog-service";
import { getSupabaseApiClient } from "@/lib/supabase/api";
import { getAllValidClusters } from "@/lib/seo/cluster-engine";
import { getPublishedDestinations } from "@/lib/destination-service";

export const dynamic = "force-dynamic";

/**
 * Dynamic XML Sitemap containing strictly canonical, HTTP 200 indexable URLs.
 * Excludes redirect aliases (/kashmir-tours, /odisha-tours, /rajasthan-tours, /tours),
 * private dashboards (/my-enquiries), admin routes, drafts, and API routes.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = SITE_CONFIG.url;
  const fallbackDate = new Date("2026-11-26T10:00:00.000Z");

  // 1. Core Canonical Static Routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: fallbackDate,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${siteUrl}/packages`,
      lastModified: fallbackDate,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: fallbackDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: fallbackDate,
      changeFrequency: "monthly",
      priority: 0.75,
    },
  ];

  // 2. Published Tour Detail Routes (/tours/[slug]) with accurate timestamps
  const tourMap = new Map<string, string>();
  for (const t of DEFAULT_TOURS) {
    if (t.status === "published" && t.slug) {
      tourMap.set(t.slug, t.updated_at || t.created_at);
    }
  }

  try {
    const { client } = getSupabaseApiClient();
    if (client) {
      const { data } = await client
        .from("tours")
        .select("slug, updated_at, created_at")
        .eq("status", "published");
      if (Array.isArray(data)) {
        for (const row of data) {
          if (row.slug) {
            tourMap.set(row.slug, row.updated_at || row.created_at || fallbackDate.toISOString());
          }
        }
      }
    }
  } catch (err) {
    console.warn("[sitemap] Using default tours fallback:", err);
  }

  const tourRoutes: MetadataRoute.Sitemap = Array.from(tourMap.entries()).map(
    ([slug, updatedAt]) => ({
      url: `${siteUrl}/tours/${slug}`,
      lastModified: updatedAt ? new Date(updatedAt) : fallbackDate,
      changeFrequency: "weekly",
      priority: 0.9,
    })
  );

  // 3. Published Blog Article Routes (/blog/[slug])
  const publishedBlogs = await getAllPublishedBlogs();
  const blogRoutes: MetadataRoute.Sitemap = publishedBlogs.map((blog) => ({
    url: `${siteUrl}/blog/${blog.slug}`,
    lastModified: new Date(blog.updated_at || blog.published_at || blog.created_at),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  // 4. Published State & City Cluster Routes (strictly from published tours)
  const { clusters } = await getAllValidClusters();
  const clusterRoutes: MetadataRoute.Sitemap = clusters
    .filter((c) => c.status === "published" && c.tours.length > 0)
    .map((c) => ({
      url: `${siteUrl}${c.urlPath}`,
      lastModified: fallbackDate,
      changeFrequency: "weekly",
      priority: c.clusterType === "state" ? 0.85 : 0.8,
    }));

  // 5. Published Destination Routes (/destinations & /destinations/[slug])
  const publishedDestinations = await getPublishedDestinations();
  const destinationRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/destinations`,
      lastModified: fallbackDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    ...publishedDestinations
      .filter((d) => !d.no_index)
      .map((d) => ({
        url: `${siteUrl}/destinations/${d.slug}`,
        lastModified: d.updated_at ? new Date(d.updated_at) : fallbackDate,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      })),
  ];

  return [
    ...staticRoutes,
    ...tourRoutes,
    ...blogRoutes,
    ...clusterRoutes,
    ...destinationRoutes,
  ];
}
