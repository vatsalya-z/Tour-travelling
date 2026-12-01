import sharp from "sharp";
import { createAdminClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/utils";
import { ImageSlotKey } from "@/types/ai-images";

const BUCKET_NAME = "tour-images";

const SLOT_ORDER: ImageSlotKey[] = [
  "cover",
  "gallery-1",
  "gallery-2",
  "gallery-3",
  "gallery-4",
];

export interface ApprovedSlotUploadInput {
  slot: ImageSlotKey;
  dataUrl: string;
}

export interface ApproveAndUploadResult {
  tourId: string;
  tourSlug: string;
  cover_image: string | null;
  gallery_images: string[];
  uploadedPaths: string[];
}

function decodeImageDataUrl(dataUrl: string): Buffer {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    throw new Error("Invalid image payload: expected a base64 image data URL.");
  }
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) {
    throw new Error("Malformed image data URL.");
  }
  const base64 = dataUrl.slice(commaIdx + 1).trim();
  const buf = Buffer.from(base64, "base64");
  if (!buf.byteLength) {
    throw new Error("Decoded image buffer is empty.");
  }
  return buf;
}

/**
 * Uploads approved AI-generated WebP images to Supabase Storage under:
 *   tour-images/{tour-slug}/cover.webp
 *   tour-images/{tour-slug}/gallery-1.webp
 *   tour-images/{tour-slug}/gallery-2.webp
 *   tour-images/{tour-slug}/gallery-3.webp
 *   tour-images/{tour-slug}/gallery-4.webp
 * and updates ONLY `cover_image` and/or `gallery_images` in `public.tours`.
 */
export async function approveAndUploadTourImages(params: {
  tourId: string;
  overwriteConfirmed: boolean;
  images: ApprovedSlotUploadInput[];
}): Promise<
  | { ok: true; data: ApproveAndUploadResult }
  | {
      ok: false;
      status: number;
      error: string;
      requiresOverwriteConfirmation?: boolean;
      existingCoverImage?: string | null;
      existingGalleryImages?: string[];
    }
> {
  const adminClient = createAdminClient();
  if (!adminClient) {
    return {
      ok: false,
      status: 500,
      error: "Supabase service role client could not be initialized.",
    };
  }

  // 1. Fetch existing tour record
  const { data: tour, error: tourError } = await adminClient
    .from("tours")
    .select("id, slug, name, cover_image, gallery_images")
    .eq("id", params.tourId)
    .maybeSingle();

  if (tourError) {
    return {
      ok: false,
      status: 500,
      error: `Failed to query tour: ${tourError.message}`,
    };
  }

  if (!tour) {
    return {
      ok: false,
      status: 404,
      error: `Tour with ID '${params.tourId}' not found.`,
    };
  }

  const existingCover = typeof tour.cover_image === "string" && tour.cover_image.trim()
    ? tour.cover_image.trim()
    : null;
  const existingGallery: string[] = Array.isArray(tour.gallery_images)
    ? tour.gallery_images.filter((g: unknown) => typeof g === "string" && g.trim().length > 0)
    : [];

  const hasCoverUpload = params.images.some((i) => i.slot === "cover");
  const hasGalleryUpload = params.images.some((i) => i.slot !== "cover");

  const wouldOverwriteCover = hasCoverUpload && Boolean(existingCover);
  const wouldOverwriteGallery = hasGalleryUpload && existingGallery.length > 0;

  if ((wouldOverwriteCover || wouldOverwriteGallery) && !params.overwriteConfirmed) {
    return {
      ok: false,
      status: 409,
      error:
        "This tour already has existing images. Explicit admin confirmation is required before overwriting.",
      requiresOverwriteConfirmation: true,
      existingCoverImage: existingCover,
      existingGalleryImages: existingGallery,
    };
  }

  // 2. Ensure `tour-images` bucket exists and is public
  const { data: buckets, error: bucketListErr } = await adminClient.storage.listBuckets();
  if (bucketListErr) {
    return {
      ok: false,
      status: 500,
      error: `Failed to inspect Supabase Storage buckets: ${bucketListErr.message}`,
    };
  }

  if (!buckets?.some((b) => b.name === BUCKET_NAME)) {
    const { error: createBucketErr } = await adminClient.storage.createBucket(BUCKET_NAME, {
      public: true,
      fileSizeLimit: 10485760, // 10MB
    });
    if (createBucketErr) {
      return {
        ok: false,
        status: 500,
        error: `Failed to create '${BUCKET_NAME}' bucket: ${createBucketErr.message}`,
      };
    }
  }

  const safeSlug = slugify(tour.slug || tour.name || tour.id) || tour.id;
  const versionStamp = Date.now();
  const uploadedPaths: string[] = [];

  let nextCoverUrl = existingCover;
  const uploadedGalleryMap = new Map<ImageSlotKey, string>();

  // Sort uploads in deterministic slot order
  const sortedInputs = [...params.images].sort(
    (a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot)
  );

  for (const item of sortedInputs) {
    const rawBuf = decodeImageDataUrl(item.dataUrl);

    // Re-encode/verify clean WebP (never store base64 in DB)
    const webpBuffer = await sharp(rawBuf)
      .resize(1600, 900, { fit: "cover", position: "center", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();

    const objectPath = `${safeSlug}/${item.slot}.webp`;

    const { error: uploadError } = await adminClient.storage
      .from(BUCKET_NAME)
      .upload(objectPath, webpBuffer, {
        contentType: "image/webp",
        cacheControl: "3600",
        upsert: true,
      });

    if (uploadError) {
      return {
        ok: false,
        status: 500,
        error: `Failed to upload ${BUCKET_NAME}/${objectPath}: ${uploadError.message}`,
      };
    }

    const { data: publicData } = adminClient.storage
      .from(BUCKET_NAME)
      .getPublicUrl(objectPath);

    const publicUrl = `${publicData.publicUrl}?v=${versionStamp}`;
    if (publicUrl.startsWith("data:")) {
      return {
        ok: false,
        status: 500,
        error: "Refused to persist non-CDN image URL.",
      };
    }

    uploadedPaths.push(`${BUCKET_NAME}/${objectPath}`);

    if (item.slot === "cover") {
      nextCoverUrl = publicUrl;
    } else {
      uploadedGalleryMap.set(item.slot, publicUrl);
    }
  }

  const nextGalleryImages = hasGalleryUpload
    ? (["gallery-1", "gallery-2", "gallery-3", "gallery-4"] as ImageSlotKey[])
        .map((slot) => uploadedGalleryMap.get(slot))
        .filter((u): u is string => Boolean(u))
    : existingGallery;

  // 3. Update ONLY `cover_image`, `gallery_images`, and `updated_at` — preserve all other fields
  const updateFields: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (hasCoverUpload) {
    updateFields.cover_image = nextCoverUrl;
  }
  if (hasGalleryUpload) {
    updateFields.gallery_images = nextGalleryImages;
  }

  const { data: updatedTour, error: updateError } = await adminClient
    .from("tours")
    .update(updateFields)
    .eq("id", tour.id)
    .select("id, slug, cover_image, gallery_images")
    .single();

  if (updateError || !updatedTour) {
    return {
      ok: false,
      status: 500,
      error: `Images uploaded to storage, but updating tour record failed: ${
        updateError?.message || "Unknown error"
      }`,
    };
  }

  return {
    ok: true,
    data: {
      tourId: updatedTour.id,
      tourSlug: updatedTour.slug,
      cover_image: updatedTour.cover_image || null,
      gallery_images: Array.isArray(updatedTour.gallery_images)
        ? updatedTour.gallery_images
        : [],
      uploadedPaths,
    },
  };
}
