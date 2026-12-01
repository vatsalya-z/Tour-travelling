import { NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/supabase/auth-guard";
import {
  GeminiApiError,
  generateGeminiWebpImage,
} from "@/lib/ai/gemini-client";
import {
  ALL_IMAGE_SLOTS,
  GeneratedSlotPreview,
  ImageSlotKey,
} from "@/types/ai-images";

export const maxDuration = 60;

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
    const slot = body?.slot as ImageSlotKey;
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    const label = typeof body?.label === "string" ? body.label.trim() : slot;
    const subject = typeof body?.subject === "string" ? body.subject.trim() : "";
    const location = typeof body?.location === "string" ? body.location.trim() : "";
    const targetPath = typeof body?.targetPath === "string" ? body.targetPath.trim() : "";
    const customNote = typeof body?.customNote === "string" ? body.customNote.trim() : "";
    const permittedReferenceImageUrl =
      typeof body?.permittedReferenceImageUrl === "string"
        ? body.permittedReferenceImageUrl.trim()
        : undefined;

    if (!ALL_IMAGE_SLOTS.includes(slot)) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          error: "Invalid image slot.",
        },
        { status: 400 }
      );
    }

    if (!prompt || prompt.length < 10) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          error: "A detailed image prompt is required.",
        },
        { status: 400 }
      );
    }

    const effectivePrompt = customNote
      ? `${prompt}\n\nAdmin refinement instructions: ${customNote}`
      : prompt;

    const generated = await generateGeminiWebpImage({
      prompt: effectivePrompt,
      aspectRatio: "16:9",
      permittedReferenceImageUrl,
    });

    const preview: GeneratedSlotPreview = {
      slot,
      label,
      subject,
      location,
      prompt: effectivePrompt,
      targetPath,
      previewDataUrl: generated.dataUrl,
      mimeType: "image/webp",
      byteSize: generated.byteSize,
      width: generated.width,
      height: generated.height,
      modelUsed: generated.modelUsed,
      approvalState: "pending",
    };

    return NextResponse.json({
      success: true,
      message: `Generated ${label} preview successfully.`,
      data: preview,
    });
  } catch (err: unknown) {
    if (err instanceof GeminiApiError) {
      return NextResponse.json(
        {
          success: false,
          message: "Gemini image generation failed",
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
        message: "Internal server error during image generation",
        error: message,
      },
      { status: 500 }
    );
  }
}
