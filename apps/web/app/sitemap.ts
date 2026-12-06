import type { MetadataRoute } from "next";
import { SITE_CONFIG, STATIC_PAGE_METADATA } from "@/data/seo/pageMetadata";
import { DEFAULT_TOURS } from "@/lib/tour-default-data";
import { getAllPublishedBlogs } from "@/lib/blog-service";
import { getSupabaseApiClient } from "@/lib/supabase/api";
import { getAllValidClusters } from "@/lib/seo/cluster-engine";
import { getPublishedDestinations } from "@/lib/destination-service";
import { resolveAbsoluteAssetUrl } from "@/lib/seo/canonical";

export const dynamic = "force-dynamic";

const EXCLUDED_TEST_SLUGS = new Set(["tester", "test", "sample"]);

/**
 * Dynamic XML Sitemap (with Google Image Sitemap entries) containing strictly
 * canonical, HTTP 200 indexable URLs synchronized with live published database records.
 * Excludes redirect aliases (/kashmir-tours, /odisha-tours, /odissa-tours, /rajasthan-tours, /tours),
 * private dashboards (/my-enquiries), admin routes, test records, drafts, and API routes.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = SITE_CONFIG.url;
  const fallbackDate = new Date("2026-12-06T07:30:00.000Z");

  // 1. Published Tour Detail Routes (/tours/[slug]) strictly from live DB (fallback only if DB unavailable)
  const tourEntries: { slug: string; updatedAt: string; coverImage?: string | null }[] = [];
  let loadedFromDb = false;

  try {
    const { client } = getSupabaseApiClient();
    if (client) {
      const { data, error } = await client
        .from("tours")
        .select("slug, updated_at, created_at, cover_image")
        .eq("status", "published");

      if (!error && Array.isArray(data)) {
        loadedFromDb = true;
        for (const row of data) {
          const cleanSlug = (row.slug || "").trim().toLowerCase();
          if (cleanSlug && !EXCLUDED_TEST_SLUGS.has(cleanSlug)) {
            tourEntries.push({
              slug: row.slug,
              updatedAt: row.updated_at || row.created_at || fallbackDate.toISOString(),
              coverImage: row.cover_image,
            });
          }
        }
      }
    }
  } catch (err) {
    console.warn("[sitemap] Falling back to default tours:", err);
  }

  if (!loadedFromDb) {
    for (const t of DEFAULT_TOURS) {
      const cleanSlug = (t.slug || "").trim().toLowerCase();
      if (t.status === "published" && cleanSlug && !EXCLUDED_TEST_SLUGS.has(cleanSlug)) {
        tourEntries.push({
          slug: t.slug,
          updatedAt: t.updated_at || t.created_at || fallbackDate.toISOString(),
          coverImage: t.cover_image,
        });
      }
    }
  }

  const latestTourDate = tourEntries.reduce((latest, item) => {
    const d = new Date(item.updatedAt);
    return !isNaN(d.getTime()) && d > latest ? d : latest;
  }, fallbackDate);

  // 2. Core Canonical Static Routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: latestTourDate,
      changeFrequency: "daily",
      priority: 1.0,
      images: [resolveAbsoluteAssetUrl(STATIC_PAGE_METADATA.home.ogImage)],
    },
    {
      url: `${siteUrl}/packages`,
      lastModified: latestTourDate,
      changeFrequency: "daily",
      priority: 0.95,
      images: [
        resolveAbsoluteAssetUrl("/images/hero/package-hero-section.png"),
        resolveAbsoluteAssetUrl("/images/packages/packages-hero-kashmir.webp"),
        resolveAbsoluteAssetUrl("/images/packages/packages-hero-odisha.webp"),
        resolveAbsoluteAssetUrl("/images/packages/packages-hero-rajasthan.webp"),
      ],
    },
    {
      url: `${siteUrl}/destinations`,
      lastModified: latestTourDate,
      changeFrequency: "weekly",
      priority: 0.85,
      images: [resolveAbsoluteAssetUrl(STATIC_PAGE_METADATA.destinations.ogImage)],
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: fallbackDate,
      changeFrequency: "weekly",
      priority: 0.85,
      images: [resolveAbsoluteAssetUrl(STATIC_PAGE_METADATA.blog.ogImage)],
    },
    {
      url: `${siteUrl}/about`,
      lastModified: fallbackDate,
      changeFrequency: "monthly",
      priority: 0.75,
      images: [resolveAbsoluteAssetUrl(STATIC_PAGE_METADATA.about.ogImage)],
    },
  ];

  const tourRoutes: MetadataRoute.Sitemap = tourEntries.map(({ slug, updatedAt, coverImage }) => ({
    url: `${siteUrl}/tours/${slug}`,
    lastModified: updatedAt ? new Date(updatedAt) : fallbackDate,
    changeFrequency: "weekly",
    priority: 0.9,
    ...(coverImage ? { images: [resolveAbsoluteAssetUrl(coverImage)] } : {}),
  }));

  // 3. Published Blog Article Routes (/blog/[slug])
  const publishedBlogs = await getAllPublishedBlogs();
  const blogRoutes: MetadataRoute.Sitemap = publishedBlogs.map((blog) => ({
    url: `${siteUrl}/blog/${blog.slug}`,
    lastModified: new Date(blog.updated_at || blog.published_at || blog.created_at),
    changeFrequency: "monthly",
    priority: 0.75,
    ...(blog.featured_image ? { images: [resolveAbsoluteAssetUrl(blog.featured_image)] } : {}),
  }));

  // 4. Published State & City Cluster Routes (strictly from published tours)
  const { clusters } = await getAllValidClusters();
  const clusterRoutes: MetadataRoute.Sitemap = clusters
    .filter((c) => c.status === "published" && c.tours.length > 0)
    .map((c) => {
      const latestClusterTourDate = c.tours.reduce((latest, t) => {
        const d = new Date(t.updated_at || t.created_at || fallbackDate);
        return !isNaN(d.getTime()) && d > latest ? d : latest;
      }, fallbackDate);

      return {
        url: `${siteUrl}${c.urlPath}`,
        lastModified: latestClusterTourDate,
        changeFrequency: "weekly",
        priority: c.clusterType === "state" ? 0.85 : 0.8,
        ...(c.heroImage ? { images: [resolveAbsoluteAssetUrl(c.heroImage)] } : {}),
      };
    });

  // 5. Published Destination Detail Routes (/destinations/[slug])
  const publishedDestinations = await getPublishedDestinations();
  const destinationDetailRoutes: MetadataRoute.Sitemap = publishedDestinations
    .filter((d) => !d.no_index)
    .map((d) => ({
      url: `${siteUrl}/destinations/${d.slug}`,
      lastModified: d.updated_at ? new Date(d.updated_at) : fallbackDate,
      changeFrequency: "weekly" as const,
      priority: 0.85,
      ...(d.cover_image ? { images: [resolveAbsoluteAssetUrl(d.cover_image)] } : {}),
    }));

  // Deduplicate by canonical URL to guarantee zero duplicate <url> entries
  const seen = new Set<string>();
  const allEntries = [
    ...staticRoutes,
    ...tourRoutes,
    ...destinationDetailRoutes,
    ...clusterRoutes,
    ...blogRoutes,
  ];

  return allEntries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
