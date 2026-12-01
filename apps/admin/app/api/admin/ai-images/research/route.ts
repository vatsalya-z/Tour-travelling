import { NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/supabase/auth-guard";
import { createAdminClient } from "@/lib/supabase/admin";
import { researchTourAndPreparePrompts } from "@/lib/ai/google-research";
import { GeminiApiError } from "@/lib/ai/gemini-client";
import { Tour } from "@/types/tour";

export const maxDuration = 60;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  try {
    const auth = await verifyAdminAuth(request);
    if (!auth.isAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: auth.statusCode === 403 ? "Forbidden" : "Authentication required",
          error: auth.error || "Administrator privileges required",
        },
        { status: auth.statusCode || 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const tourId = typeof body?.tourId === "string" ? body.tourId.trim() : "";

    if (!tourId || !UUID_REGEX.test(tourId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          error: "A valid tourId UUID is required.",
        },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();
    if (!adminClient) {
      return NextResponse.json(
        {
          success: false,
          message: "Database unavailable",
          error: "Supabase service role client could not be initialized.",
        },
        { status: 500 }
      );
    }

    const { data: tour, error: fetchError } = await adminClient
      .from("tours")
      .select("*, destination:destinations(*)")
      .eq("id", tourId)
      .maybeSingle();

    if (fetchError) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to fetch tour",
          error: fetchError.message,
        },
        { status: 500 }
      );
    }

    if (!tour) {
      return NextResponse.json(
        {
          success: false,
          message: "Tour not found",
          error: `No tour found with ID '${tourId}'.`,
        },
        { status: 404 }
      );
    }

    const researchResult = await researchTourAndPreparePrompts(tour as unknown as Tour);

    return NextResponse.json({
      success: true,
      message: "Package analyzed and Google visual research completed.",
      data: researchResult,
    });
  } catch (err: unknown) {
    if (err instanceof GeminiApiError) {
      return NextResponse.json(
        {
          success: false,
          message: "Gemini research failed",
          error: err.message,
          code: err.code,
        },
        { status: err.status || 500 }
      );
    }

    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error during research",
        error: message,
      },
      { status: 500 }
    );
  }
}
