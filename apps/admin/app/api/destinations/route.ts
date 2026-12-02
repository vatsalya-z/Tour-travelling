import { NextResponse } from "next/server";
import { getSupabaseApiClient } from "@/lib/supabase/api";
import { verifyAdminAuth } from "@/lib/supabase/auth-guard";

export const dynamic = "force-dynamic";

const EXTENDED_DESTINATION_COLUMNS = [
  "short_description",
  "location_label",
  "cover_image_alt",
  "ideal_duration",
  "highlights",
  "quick_info",
  "featured_tour_ids",
  "nearby_destination_ids",
  "faqs",
  "map_enabled",
  "map_heading",
  "map_address",
  "map_embed_url",
  "map_directions_url",
  "seo_content",
  "focus_keyword",
  "secondary_keywords",
  "canonical_url",
  "og_image",
  "no_index",
] as const;

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function stripExtendedColumns(payload: Record<string, unknown>): Record<string, unknown> {
  const copy = { ...payload };
  for (const col of EXTENDED_DESTINATION_COLUMNS) {
    delete copy[col];
  }
  return copy;
}

/**
 * GET /api/destinations
 * Fetches destination spots / regions from public.destinations table.
 */
export async function GET(request: Request) {
  try {
    const { client } = getSupabaseApiClient();

    if (!client) {
      return NextResponse.json(
        { success: false, error: "Supabase credentials are not configured in .env.local" },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const state = searchParams.get("state");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    let query = client
      .from("destinations")
      .select("*")
      .order("name", { ascending: true });

    if (state) {
      query = query.eq("state", state);
    }

    if (status) {
      query = query.eq("status", status);
    }

    if (search) {
      const q = search.trim();
      query = query.or(`name.ilike.%${q}%,state.ilike.%${q}%`);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      count: data?.length || 0,
      data: data || [],
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

/**
 * POST /api/destinations
 * Creates a new holiday destination spot matching public.destinations SQL schema.
 */
export async function POST(request: Request) {
  try {
    const auth = await verifyAdminAuth(request);
    if (!auth.isAuthenticated || !auth.isAdmin) {
      return NextResponse.json(
        { success: false, error: auth.error || "Unauthorized" },
        { status: auth.statusCode || 401 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const {
      name,
      slug,
      state,
      short_description,
      location_label,
      description,
      cover_image,
      cover_image_alt,
      gallery_images = [],
      best_time_to_visit,
      ideal_duration,
      attractions = [],
      highlights = [],
      quick_info = [],
      featured_tour_ids = [],
      nearby_destination_ids = [],
      faqs = [],
      map_enabled = true,
      map_heading,
      map_address,
      map_embed_url,
      map_directions_url,
      seo_content,
      meta_title,
      meta_description,
      focus_keyword,
      secondary_keywords,
      canonical_url,
      og_image,
      no_index = false,
      status = "published",
    } = body || {};

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "name is required" },
        { status: 400 }
      );
    }

    if (!state || typeof state !== "string" || !state.trim()) {
      return NextResponse.json(
        { success: false, error: "state is required" },
        { status: 400 }
      );
    }

    const cleanSlug =
      slug && typeof slug === "string" && slug.trim()
        ? generateSlug(slug)
        : generateSlug(name);

    const assignedStatus = status === "draft" ? "draft" : "published";

    const { client } = getSupabaseApiClient();

    if (!client) {
      return NextResponse.json(
        { success: false, error: "Supabase credentials are not configured in .env.local" },
        { status: 500 }
      );
    }

    const payload: Record<string, unknown> = {
      name: name.trim(),
      slug: cleanSlug,
      state: state.trim(),
      short_description: short_description ? String(short_description).trim() : null,
      location_label: location_label ? String(location_label).trim() : null,
      description: description ? String(description).trim() : null,
      cover_image: cover_image ? String(cover_image).trim() : null,
      cover_image_alt: cover_image_alt ? String(cover_image_alt).trim() : null,
      gallery_images: Array.isArray(gallery_images) ? gallery_images : [],
      best_time_to_visit: best_time_to_visit ? String(best_time_to_visit).trim() : null,
      ideal_duration: ideal_duration ? String(ideal_duration).trim() : null,
      attractions: Array.isArray(attractions) ? attractions : [],
      highlights: Array.isArray(highlights) ? highlights : [],
      quick_info: Array.isArray(quick_info) ? quick_info : [],
      featured_tour_ids: Array.isArray(featured_tour_ids) ? featured_tour_ids : [],
      nearby_destination_ids: Array.isArray(nearby_destination_ids)
        ? nearby_destination_ids
        : [],
      faqs: Array.isArray(faqs) ? faqs : [],
      map_enabled: Boolean(map_enabled),
      map_heading: map_heading ? String(map_heading).trim() : null,
      map_address: map_address ? String(map_address).trim() : null,
      map_embed_url: map_embed_url ? String(map_embed_url).trim() : null,
      map_directions_url: map_directions_url ? String(map_directions_url).trim() : null,
      seo_content: seo_content ? String(seo_content).trim() : null,
      meta_title: meta_title ? String(meta_title).trim() : null,
      meta_description: meta_description ? String(meta_description).trim() : null,
      focus_keyword: focus_keyword ? String(focus_keyword).trim() : null,
      secondary_keywords: secondary_keywords ? String(secondary_keywords).trim() : null,
      canonical_url: canonical_url ? String(canonical_url).trim() : null,
      og_image: og_image ? String(og_image).trim() : null,
      no_index: Boolean(no_index),
      status: assignedStatus,
    };

    let { data, error } = await client
      .from("destinations")
      .insert(payload)
      .select()
      .single();

    if (
      error &&
      /column .* does not exist|could not find the .* column .* in the schema cache/i.test(
        error.message
      )
    ) {
      const retry = await client
        .from("destinations")
        .insert(stripExtendedColumns(payload))
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Destination created successfully",
        data,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
