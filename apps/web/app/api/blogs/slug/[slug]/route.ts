import { NextResponse } from "next/server";
import { getSupabaseApiClient } from "@/lib/supabase/api";
import { verifyAdminAuth } from "@/lib/supabase/auth-guard";
import { DEFAULT_BLOGS } from "@/lib/blog-default-data";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{
    slug: string;
  }>;
}

/**
 * GET /api/blogs/slug/[slug]
 * Public endpoint to fetch a single published blog by its URL slug.
 * Falls back gracefully to DEFAULT_BLOGS when Supabase is offline or unconfigured.
 */
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { slug } = await params;

    if (!slug || typeof slug !== "string" || !slug.trim()) {
      return NextResponse.json(
        { success: false, error: "Blog slug is required" },
        { status: 400 }
      );
    }

    const cleanSlug = slug.trim().toLowerCase();
    const { client } = getSupabaseApiClient();

    if (client) {
      try {
        const { data: blog, error } = await client
          .from("blogs")
          .select("*")
          .eq("slug", cleanSlug)
          .maybeSingle();

        if (!error && blog) {
          if (blog.status !== "PUBLISHED") {
            const auth = await verifyAdminAuth(request);
            if (!auth.isAdmin) {
              return NextResponse.json(
                { success: false, error: "This article is currently not published." },
                { status: 404 }
              );
            }
          }

          let relatedBlogs: any[] = [];
          const { data: relData } = await client
            .from("blogs")
            .select("id, title, slug, excerpt, featured_image, category, author_name, published_at")
            .eq("status", "PUBLISHED")
            .neq("id", blog.id)
            .order("published_at", { ascending: false })
            .limit(3);

          relatedBlogs = relData || [];

          return NextResponse.json({
            success: true,
            data: {
              ...blog,
              related: relatedBlogs,
            },
          });
        }
      } catch {
        // Fallback to DEFAULT_BLOGS below
      }
    }

    const fallback = DEFAULT_BLOGS.find(
      (b) => b.slug.toLowerCase() === cleanSlug && b.status === "PUBLISHED"
    );

    if (!fallback) {
      return NextResponse.json(
        { success: false, error: `Blog with slug '${cleanSlug}' was not found.` },
        { status: 404 }
      );
    }

    const related = DEFAULT_BLOGS.filter(
      (b) => b.slug !== fallback.slug && b.status === "PUBLISHED"
    ).slice(0, 3);

    return NextResponse.json({
      success: true,
      data: {
        ...fallback,
        related,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
