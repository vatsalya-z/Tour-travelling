import { NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/supabase/auth-guard";
import { approveAndUploadTourImages } from "@/lib/ai/storage-approve";
import { ALL_IMAGE_SLOTS, ImageSlotKey } from "@/types/ai-images";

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
    const overwriteConfirmed = Boolean(body?.overwriteConfirmed);
    const rawImages = Array.isArray(body?.images) ? body.images : [];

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

    const images = rawImages
      .filter(
        (item: any) =>
          item &&
          ALL_IMAGE_SLOTS.includes(item.slot as ImageSlotKey) &&
          typeof item.dataUrl === "string" &&
          item.dataUrl.startsWith("data:image/")
      )
      .map((item: any) => ({
        slot: item.slot as ImageSlotKey,
        dataUrl: item.dataUrl as string,
      }));

    if (images.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          error: "At least one approved image is required before uploading.",
        },
        { status: 400 }
      );
    }

    const result = await approveAndUploadTourImages({
      tourId,
      overwriteConfirmed,
      images,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          success: false,
          message: result.requiresOverwriteConfirmation
            ? "Explicit overwrite confirmation required"
            : "Upload failed",
          error: result.error,
          requiresOverwriteConfirmation: result.requiresOverwriteConfirmation || false,
          existingCoverImage: result.existingCoverImage ?? null,
          existingGalleryImages: result.existingGalleryImages ?? [],
        },
        { status: result.status }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Approved images uploaded to Supabase Storage and tour updated.",
      data: result.data,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error during upload & approval",
        error: message,
      },
      { status: 500 }
    );
  }
}
