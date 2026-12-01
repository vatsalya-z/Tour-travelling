import sharp from "sharp";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

export function getGeminiApiKey(): string | null {
  const key = (process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY || "").trim();
  return key || null;
}

export function getGeminiResearchModel(): string {
  return (process.env.GEMINI_RESEARCH_MODEL || "gemini-2.5-flash").trim();
}

export function getGeminiImageModel(): string {
  return (process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image").trim();
}

export class GeminiApiError extends Error {
  status: number;
  code?: string;
  retryable: boolean;

  constructor(message: string, status: number, code?: string, retryable = false) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function geminiFetchWithRetry(
  path: string,
  body: Record<string, unknown>,
  options: { timeoutMs?: number; maxRetries?: number } = {}
): Promise<any> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new GeminiApiError(
      "GEMINI_API_KEY is not configured in server environment variables.",
      500,
      "MISSING_API_KEY",
      false
    );
  }

  const timeoutMs = options.timeoutMs ?? 45000;
  const maxRetries = options.maxRetries ?? 3;
  const url = `${GEMINI_API_BASE}/${path}`;

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      const rawText = await response.text();
      let json: any = null;
      try {
        json = rawText ? JSON.parse(rawText) : null;
      } catch {
        json = null;
      }

      if (response.ok) {
        return json;
      }

      const apiMessage =
        json?.error?.message ||
        rawText?.slice(0, 300) ||
        `Gemini API returned HTTP ${response.status}`;
      const apiCode = json?.error?.status || String(response.status);
      const retryable = response.status === 429 || response.status === 500 || response.status === 503;

      const err = new GeminiApiError(apiMessage, response.status, apiCode, retryable);
      lastError = err;

      if (retryable && attempt < maxRetries) {
        const retryAfterHeader = response.headers.get("retry-after");
        const parsedRetrySec = retryAfterHeader ? Number(retryAfterHeader) : NaN;
        const backoffMs = !isNaN(parsedRetrySec)
          ? Math.min(parsedRetrySec * 1000, 15000)
          : Math.min(1500 * Math.pow(2, attempt) + Math.floor(Math.random() * 600), 15000);
        await sleep(backoffMs);
        continue;
      }

      throw err;
    } catch (err: any) {
      if (err?.name === "AbortError") {
        lastError = new GeminiApiError(
          `Gemini API request timed out after ${Math.round(timeoutMs / 1000)}s`,
          504,
          "TIMEOUT",
          true
        );
      } else if (err instanceof GeminiApiError) {
        lastError = err;
        if (!err.retryable) throw err;
      } else {
        lastError = new GeminiApiError(
          err?.message || "Network error calling Gemini API",
          502,
          "NETWORK_ERROR",
          true
        );
      }

      if (attempt < maxRetries) {
        await sleep(1200 * Math.pow(2, attempt));
        continue;
      }
      throw lastError;
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError || new GeminiApiError("Unknown Gemini API failure", 500);
}

export interface GroundedTextResponse {
  text: string;
  webSearchQueries: string[];
  groundingChunks: Array<{ title: string; url: string }>;
}

/**
 * Calls Gemini text/reasoning model, optionally with Google Search grounding enabled.
 */
export async function generateGeminiText(params: {
  prompt: string;
  systemInstruction?: string;
  useGoogleSearch?: boolean;
  responseMimeType?: "application/json" | "text/plain";
  temperature?: number;
  model?: string;
}): Promise<GroundedTextResponse> {
  const model = params.model || getGeminiResearchModel();

  const payload: Record<string, unknown> = {
    contents: [
      {
        role: "user",
        parts: [{ text: params.prompt }],
      },
    ],
    generationConfig: {
      temperature: params.temperature ?? 0.3,
      ...(params.responseMimeType && !params.useGoogleSearch
        ? { responseMimeType: params.responseMimeType }
        : {}),
    },
  };

  if (params.systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: params.systemInstruction }],
    };
  }

  if (params.useGoogleSearch) {
    payload.tools = [{ google_search: {} }];
  }

  const json = await geminiFetchWithRetry(`models/${model}:generateContent`, payload, {
    timeoutMs: 35000,
    maxRetries: 2,
  });

  const candidate = json?.candidates?.[0];
  const parts: any[] = candidate?.content?.parts || [];
  const text = parts
    .map((p) => (typeof p?.text === "string" ? p.text : ""))
    .filter(Boolean)
    .join("\n")
    .trim();

  const groundingMeta = candidate?.groundingMetadata;
  const webSearchQueries: string[] = Array.isArray(groundingMeta?.webSearchQueries)
    ? groundingMeta.webSearchQueries.filter((q: unknown) => typeof q === "string")
    : [];

  const rawChunks: any[] = Array.isArray(groundingMeta?.groundingChunks)
    ? groundingMeta.groundingChunks
    : [];

  const seenUrls = new Set<string>();
  const groundingChunks: Array<{ title: string; url: string }> = [];
  for (const chunk of rawChunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (typeof uri === "string" && uri.startsWith("http") && !seenUrls.has(uri)) {
      seenUrls.add(uri);
      groundingChunks.push({
        title: typeof title === "string" && title.trim() ? title.trim() : uri,
        url: uri,
      });
    }
  }

  return { text, webSearchQueries, groundingChunks };
}

/**
 * Fetches an open-licensed reference thumbnail in memory ONLY so Gemini can inspect
 * real-world visual characteristics if permitted. Never persisted as a website asset.
 */
async function fetchPermittedReferenceInlineData(
  imageUrl: string
): Promise<{ mimeType: string; data: string } | null> {
  if (!imageUrl || !imageUrl.startsWith("https://")) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(imageUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "TourTripHolidays-VisualResearch/1.0 (+https://tourtripholidays.com)",
      },
    });
    if (!res.ok) return null;
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (!contentType.startsWith("image/jpeg") && !contentType.startsWith("image/png") && !contentType.startsWith("image/webp")) {
      return null;
    }
    const arrayBuffer = await res.arrayBuffer();
    if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > 4 * 1024 * 1024) {
      return null;
    }
    return {
      mimeType: contentType.split(";")[0].trim(),
      data: Buffer.from(arrayBuffer).toString("base64"),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface GeneratedWebpImage {
  buffer: Buffer;
  base64: string;
  dataUrl: string;
  mimeType: "image/webp";
  byteSize: number;
  width: number;
  height: number;
  modelUsed: string;
}

/**
 * Generates an original 16:9 travel photograph via Gemini native image generation
 * and converts it to optimized WebP (1600x900) for fast web delivery.
 */
export async function generateGeminiWebpImage(params: {
  prompt: string;
  aspectRatio?: "16:9";
  permittedReferenceImageUrl?: string;
}): Promise<GeneratedWebpImage> {
  const model = getGeminiImageModel();
  const aspectRatio = params.aspectRatio || "16:9";

  const fullPrompt = [
    params.prompt.trim(),
    "Photography requirements: authentic real-world editorial travel photography, natural daylight or golden hour lighting, realistic local architecture, genuine regional geography and flora, sharp focus, rich natural colors, 16:9 horizontal framing.",
    "Strictly exclude: NO text, NO words, NO watermarks, NO logos, NO captions, NO borders, NO UI elements, NO collage or split-screen frames, NO synthetic fantasy buildings.",
  ].join("\n\n");

  const parts: Array<Record<string, unknown>> = [];

  // Attach permitted open-licensed visual reference if provided (in-memory only)
  if (params.permittedReferenceImageUrl) {
    const inlineRef = await fetchPermittedReferenceInlineData(params.permittedReferenceImageUrl);
    if (inlineRef) {
      parts.push({
        inlineData: {
          mimeType: inlineRef.mimeType,
          data: inlineRef.data,
        },
      });
      parts.push({
        text: "Use the attached photograph ONLY as a factual visual reference for real-world architectural proportions, geography, and natural surroundings. Generate a completely NEW, original, freshly composed travel photograph from a distinct vantage point—do not copy or reproduce the reference photo.",
      });
    }
  }

  parts.push({ text: fullPrompt });

  const supportsImageSize = model.includes("gemini-3");
  const buildBody = (useParts: Array<Record<string, unknown>>, includeImageSize: boolean) => ({
    contents: [{ role: "user", parts: useParts }],
    generationConfig: {
      responseModalities: ["IMAGE"],
      imageConfig: {
        aspectRatio,
        ...(includeImageSize ? { imageSize: "1K" } : {}),
      },
    },
  });

  let json: any;
  try {
    json = await geminiFetchWithRetry(
      `models/${model}:generateContent`,
      buildBody(parts, supportsImageSize),
      { timeoutMs: 55000, maxRetries: 2 }
    );
  } catch (err) {
    // Graceful fallback: retry without reference inlineData / imageSize if rejected
    if (err instanceof GeminiApiError && err.status === 400 && parts.length > 1) {
      json = await geminiFetchWithRetry(
        `models/${model}:generateContent`,
        buildBody([{ text: fullPrompt }], false),
        { timeoutMs: 55000, maxRetries: 2 }
      );
    } else if (err instanceof GeminiApiError && err.status === 400 && supportsImageSize) {
      json = await geminiFetchWithRetry(
        `models/${model}:generateContent`,
        buildBody(parts, false),
        { timeoutMs: 55000, maxRetries: 2 }
      );
    } else {
      throw err;
    }
  }

  const candidateParts: any[] = json?.candidates?.[0]?.content?.parts || [];
  const imagePart = candidateParts.find(
    (p) => p?.inlineData?.data && String(p?.inlineData?.mimeType || "").startsWith("image/")
  );

  if (!imagePart?.inlineData?.data) {
    const refusalText = candidateParts
      .map((p) => p?.text || "")
      .filter(Boolean)
      .join(" ")
      .slice(0, 200);
    throw new GeminiApiError(
      refusalText
        ? `Gemini did not return an image: ${refusalText}`
        : "Gemini returned no image data for this prompt.",
      502,
      "NO_IMAGE_RETURNED",
      true
    );
  }

  const rawBuffer = Buffer.from(imagePart.inlineData.data, "base64");

  // Optimize for web performance: 1600x900 16:9 WebP
  const webpBuffer = await sharp(rawBuffer)
    .resize(1600, 900, { fit: "cover", position: "center" })
    .webp({ quality: 84, effort: 4 })
    .toBuffer();

  const meta = await sharp(webpBuffer).metadata();
  const base64 = webpBuffer.toString("base64");

  return {
    buffer: webpBuffer,
    base64,
    dataUrl: `data:image/webp;base64,${base64}`,
    mimeType: "image/webp",
    byteSize: webpBuffer.byteLength,
    width: meta.width || 1600,
    height: meta.height || 900,
    modelUsed: model,
  };
}
