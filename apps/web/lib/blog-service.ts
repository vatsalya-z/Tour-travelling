import { cache } from "react";
import { Blog } from "@/types/blog";
import { DEFAULT_BLOGS } from "./blog-default-data";
import { getSupabaseApiClient } from "./supabase/api";

/**
 * Fetch a single published blog article by slug (memoized per request with React.cache).
 * Queries Supabase first and gracefully falls back to verified DEFAULT_BLOGS.
 */
export const getBlogBySlug = cache(async function getBlogBySlug(
  slug: string,
  allowDraft: boolean = false
): Promise<Blog | null> {
  if (!slug || typeof slug !== "string") return null;
  const cleanSlug = slug.trim().toLowerCase();

  try {
    const { client } = getSupabaseApiClient();
    if (client) {
      let query = client
        .from("blogs")
        .select("*")
        .eq("slug", cleanSlug);

      if (!allowDraft) {
        query = query.eq("status", "PUBLISHED");
      }

      const { data, error } = await query.maybeSingle();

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
    (b) =>
      b.slug.toLowerCase() === cleanSlug &&
      (allowDraft || b.status === "PUBLISHED")
  );
  return fallback || null;
});

/**
 * Fetch related published blog posts (excluding current blog).
 * Prioritizes admin-selected related_blog_ids, then fills via category/tags matching.
 */
export async function getRelatedBlogs(currentBlog: Blog, limit: number = 3): Promise<Blog[]> {
  try {
    const { client } = getSupabaseApiClient();
    if (client) {
      const selected: Blog[] = [];
      const seenIds = new Set<string>([currentBlog.id]);

      // 1. Admin-selected related_blog_ids (preserving order, strictly PUBLISHED)
      if (Array.isArray(currentBlog.related_blog_ids) && currentBlog.related_blog_ids.length > 0) {
        const { data: picked } = await client
          .from("blogs")
          .select("id, title, slug, excerpt, featured_image, category, tags, author_name, image_alt, status, published_at, created_at, updated_at")
          .eq("status", "PUBLISHED")
          .in("id", currentBlog.related_blog_ids);

        if (Array.isArray(picked)) {
          const byId = new Map(picked.map((b: any) => [b.id, b as Blog]));
          for (const id of currentBlog.related_blog_ids) {
            const match = byId.get(id);
            if (match && !seenIds.has(match.id)) {
              seenIds.add(match.id);
              selected.push(match);
            }
          }
        }
      }

      if (selected.length >= limit) {
        return selected.slice(0, limit);
      }

      // 2. Automatic matching by category/tags
      const { data, error } = await client
        .from("blogs")
        .select("id, title, slug, excerpt, featured_image, category, tags, author_name, image_alt, status, published_at, created_at, updated_at")
        .eq("status", "PUBLISHED")
        .neq("slug", currentBlog.slug)
        .order("published_at", { ascending: false })
        .limit(20);

      if (!error && Array.isArray(data) && data.length > 0) {
        const candidates = (data as unknown as Blog[]).filter((b) => !seenIds.has(b.id));
        const currentTags = new Set((currentBlog.tags || []).map((t) => t.toLowerCase()));
        candidates.sort((a, b) => {
          const aScore =
            (a.category === currentBlog.category ? 2 : 0) +
            (a.tags || []).filter((t) => currentTags.has(t.toLowerCase())).length;
          const bScore =
            (b.category === currentBlog.category ? 2 : 0) +
            (b.tags || []).filter((t) => currentTags.has(t.toLowerCase())).length;
          return bScore - aScore;
        });
        return [...selected, ...candidates].slice(0, limit);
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
