import { NextResponse } from "next/server";
import { getSupabaseApiClient } from "@/lib/supabase/api";
import { verifyAdminAuth } from "@/lib/supabase/auth-guard";
import { slugify } from "@/lib/utils";
import { calculateBlogReadTime } from "@/lib/blog-toc";

const OPTIONAL_BLOG_COLUMNS = [
  "subtitle",
  "tags",
  "author_image",
  "read_time",
  "hero_images",
  "gallery_images",
  "highlights",
  "content_blocks",
  "toc_settings",
  "cta_config",
  "related_blog_ids",
  "faqs",
  "location_config",
  "section_order",
  "additional_content",
  "secondary_keywords",
  "canonical_url",
  "og_title",
  "og_description",
  "og_image",
  "no_index",
] as const;

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

/**
 * PUT /api/admin/blogs/[id]
 * Updates an existing blog article.
 */
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const auth = await verifyAdminAuth(request);
    if (!auth.isAdmin) {
      return NextResponse.json(
        { success: false, error: auth.error || "Forbidden: Administrator access required" },
        { status: auth.statusCode || 403 }
      );
    }

    const { id } = await params;
    if (!id || typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { success: false, error: "Blog ID is required" },
        { status: 400 }
      );
    }

    const { client } = getSupabaseApiClient();
    if (!client) {
      return NextResponse.json(
        { success: false, error: "Database configuration not found" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const blogId = id.trim();

    // Fetch existing blog record
    const { data: existing, error: fetchError } = await client
      .from("blogs")
      .select("*")
      .eq("id", blogId)
      .maybeSingle();

    if (fetchError || !existing) {
      return NextResponse.json(
        { success: false, error: "Blog post not found" },
        { status: 404 }
      );
    }

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (body.title !== undefined) updates.title = String(body.title).trim();
    if (body.subtitle !== undefined) updates.subtitle = body.subtitle ? String(body.subtitle).trim() : null;
    if (body.excerpt !== undefined) updates.excerpt = body.excerpt ? String(body.excerpt).trim() : null;
    if (body.content !== undefined) updates.content = String(body.content).trim();
    if (body.featured_image !== undefined) updates.featured_image = body.featured_image ? String(body.featured_image).trim() : null;
    if (body.category !== undefined) updates.category = body.category ? String(body.category).trim() : null;
    if (body.author_name !== undefined) updates.author_name = body.author_name ? String(body.author_name).trim() : null;
    if (body.author_image !== undefined) updates.author_image = body.author_image ? String(body.author_image).trim() : null;
    if (body.seo_title !== undefined) updates.seo_title = body.seo_title ? String(body.seo_title).trim() : null;
    if (body.seo_description !== undefined) updates.seo_description = body.seo_description ? String(body.seo_description).trim() : null;
    if (body.focus_keyword !== undefined) updates.focus_keyword = body.focus_keyword ? String(body.focus_keyword).trim() : null;
    if (body.secondary_keywords !== undefined) updates.secondary_keywords = body.secondary_keywords ? String(body.secondary_keywords).trim() : null;
    if (body.canonical_url !== undefined) updates.canonical_url = body.canonical_url ? String(body.canonical_url).trim() : null;
    if (body.og_title !== undefined) updates.og_title = body.og_title ? String(body.og_title).trim() : null;
    if (body.og_description !== undefined) updates.og_description = body.og_description ? String(body.og_description).trim() : null;
    if (body.og_image !== undefined) updates.og_image = body.og_image ? String(body.og_image).trim() : null;
    if (body.no_index !== undefined) updates.no_index = Boolean(body.no_index);
    if (body.image_alt !== undefined) updates.image_alt = body.image_alt ? String(body.image_alt).trim() : null;
    if (body.additional_content !== undefined) updates.additional_content = body.additional_content ? String(body.additional_content).trim() : null;
    if (Array.isArray(body.tags)) updates.tags = body.tags;
    if (Array.isArray(body.hero_images)) updates.hero_images = body.hero_images;
    if (Array.isArray(body.gallery_images)) updates.gallery_images = body.gallery_images;
    if (Array.isArray(body.highlights)) updates.highlights = body.highlights;
    if (Array.isArray(body.content_blocks)) updates.content_blocks = body.content_blocks;
    if (body.toc_settings && typeof body.toc_settings === "object") updates.toc_settings = body.toc_settings;
    if (body.cta_config && typeof body.cta_config === "object") updates.cta_config = body.cta_config;
    if (Array.isArray(body.related_blog_ids)) updates.related_blog_ids = body.related_blog_ids;
    if (Array.isArray(body.faqs)) updates.faqs = body.faqs;
    if (body.location_config && typeof body.location_config === "object") updates.location_config = body.location_config;
    if (Array.isArray(body.section_order)) updates.section_order = body.section_order;

    updates.read_time =
      typeof body.read_time === "number" && body.read_time > 0
        ? Math.round(body.read_time)
        : calculateBlogReadTime({
            subtitle: updates.subtitle ?? existing.subtitle,
            excerpt: updates.excerpt ?? existing.excerpt,
            content: updates.content ?? existing.content,
            content_blocks: updates.content_blocks ?? existing.content_blocks,
            additional_content: updates.additional_content ?? existing.additional_content,
          });

    if (body.published_at !== undefined) {
      updates.published_at =
        body.published_at && !isNaN(new Date(body.published_at).getTime())
          ? new Date(body.published_at).toISOString()
          : null;
    }

    // Slug update with uniqueness check
    if (body.slug !== undefined && body.slug.trim()) {
      const cleanSlug = slugify(body.slug.trim());
      if (cleanSlug !== existing.slug) {
        const { data: conflict } = await client
          .from("blogs")
          .select("id")
          .eq("slug", cleanSlug)
          .neq("id", blogId)
          .maybeSingle();

        if (conflict) {
          return NextResponse.json(
            { success: false, error: `Slug '${cleanSlug}' is already in use by another article` },
            { status: 409 }
          );
        }
        updates.slug = cleanSlug;
      }
    }

    // Status transition & published_at handling
    if (body.status !== undefined) {
      const targetStatus = String(body.status).toUpperCase();
      if (["DRAFT", "PUBLISHED", "UNPUBLISHED"].includes(targetStatus)) {
        updates.status = targetStatus;
        if (targetStatus === "PUBLISHED" && !existing.published_at) {
          updates.published_at = new Date().toISOString();
        }
      }
    }

    let updatePayload = { ...updates };
    let updateResult = await client
      .from("blogs")
      .update(updatePayload)
      .eq("id", blogId)
      .select()
      .single();

    for (let i = 0; i < OPTIONAL_BLOG_COLUMNS.length && updateResult.error; i++) {
      const msg = updateResult.error.message || "";
      if (!msg.includes("column") && !msg.includes("schema cache")) break;
      const col = OPTIONAL_BLOG_COLUMNS.find((c) => msg.includes(c));
      const next = { ...updatePayload };
      if (col && col in next) delete next[col];
      else OPTIONAL_BLOG_COLUMNS.forEach((c) => delete next[c]);
      if (Object.keys(next).length === Object.keys(updatePayload).length) break;
      updatePayload = next;
      updateResult = await client
        .from("blogs")
        .update(updatePayload)
        .eq("id", blogId)
        .select()
        .single();
    }

    const { data: updated, error: updateError } = updateResult;

    if (updateError) {
      return NextResponse.json(
        { success: false, error: updateError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Blog updated successfully",
      data: updated,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/blogs/[id]
 * Deletes a blog article by ID.
 */
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const auth = await verifyAdminAuth(request);
    if (!auth.isAdmin) {
      return NextResponse.json(
        { success: false, error: auth.error || "Forbidden: Administrator access required" },
        { status: auth.statusCode || 403 }
      );
    }

    const { id } = await params;
    if (!id || typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { success: false, error: "Blog ID is required" },
        { status: 400 }
      );
    }

    const { client } = getSupabaseApiClient();
    if (!client) {
      return NextResponse.json(
        { success: false, error: "Database configuration not found" },
        { status: 500 }
      );
    }

    const blogId = id.trim();

    const { error: deleteError } = await client
      .from("blogs")
      .delete()
      .eq("id", blogId);

    if (deleteError) {
      return NextResponse.json(
        { success: false, error: deleteError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

