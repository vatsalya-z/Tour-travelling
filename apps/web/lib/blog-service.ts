import { cache } from "react";
import { Blog } from "@/types/blog";
import { DEFAULT_BLOGS } from "./blog-default-data";
import { getSupabaseApiClient } from "./supabase/api";

/**
 * Fetch a single published blog article by slug (memoized per request with React.cache).
 * Queries Supabase first and gracefully falls back to verified DEFAULT_BLOGS.
 */
export const getBlogBySlug = cache(async function getBlogBySlug(slug: string): Promise<Blog | null> {
  if (!slug || typeof slug !== "string") return null;
  const cleanSlug = slug.trim().toLowerCase();

  try {
    const { client } = getSupabaseApiClient();
    if (client) {
      const { data, error } = await client
        .from("blogs")
        .select("*")
        .eq("slug", cleanSlug)
        .eq("status", "PUBLISHED")
        .maybeSingle();

      if (!error && data) {
        // If database row has short placeholder content, enrich from matching default article if available
        const fallbackMatch = DEFAULT_BLOGS.find((b) => b.slug.toLowerCase() === cleanSlug);
        const content =
          data.content && data.content.trim().length > 140
            ? data.content
            : fallbackMatch?.content || data.content;
        return {
          ...data,
          content,
        } as Blog;
      }
    }
  } catch (err) {
    console.warn("[getBlogBySlug] Falling back to DEFAULT_BLOGS:", err);
  }

  const fallback = DEFAULT_BLOGS.find(
    (b) => b.slug.toLowerCase() === cleanSlug && b.status === "PUBLISHED"
  );
  return fallback || null;
});

/**
 * Fetch related published blog posts (excluding current blog).
 */
export async function getRelatedBlogs(currentBlog: Blog, limit: number = 3): Promise<Blog[]> {
  try {
    const { client } = getSupabaseApiClient();
    if (client) {
      const { data, error } = await client
        .from("blogs")
        .select("id, title, slug, excerpt, featured_image, category, author_name, image_alt, status, published_at, created_at, updated_at")
        .eq("status", "PUBLISHED")
        .neq("slug", currentBlog.slug)
        .order("published_at", { ascending: false })
        .limit(limit);

      if (!error && Array.isArray(data) && data.length > 0) {
        return data as unknown as Blog[];
      }
    }
  } catch {
    // Fallback below
  }

  const others = DEFAULT_BLOGS.filter(
    (b) => b.slug !== currentBlog.slug && b.status === "PUBLISHED"
  );
  const sameCategory = others.filter((b) => b.category === currentBlog.category);
  const differentCategory = others.filter((b) => b.category !== currentBlog.category);
  return [...sameCategory, ...differentCategory].slice(0, limit);
}

/**
 * Fetch all published blogs with slug & updated_at for sitemap and llms generation.
 */
export async function getAllPublishedBlogs(): Promise<Blog[]> {
  try {
    const { client } = getSupabaseApiClient();
    if (client) {
      const { data, error } = await client
        .from("blogs")
        .select("*")
        .eq("status", "PUBLISHED")
        .order("published_at", { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        const existingSlugs = new Set(data.map((b: any) => b.slug));
        const missingDefaults = DEFAULT_BLOGS.filter(
          (d) => d.status === "PUBLISHED" && !existingSlugs.has(d.slug)
        );
        return [...(data as Blog[]), ...missingDefaults];
      }
    }
  } catch {
    // Fallback below
  }

  return DEFAULT_BLOGS.filter((b) => b.status === "PUBLISHED");
}
