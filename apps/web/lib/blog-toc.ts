import { Blog, BlogContentBlock } from "@/types/blog";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "") || "section";
}

/**
 * Automatically extract H2 and H3 headings from Markdown content and structured content_blocks.
 */
export function extractBlogHeadings(
  content: string = "",
  blocks: BlogContentBlock[] = []
): TocHeading[] {
  const headings: TocHeading[] = [];
  const usedIds = new Map<string, number>();

  const pushHeading = (rawText: string, level: 2 | 3) => {
    const clean = rawText.replace(/\*\*/g, "").replace(/\*/g, "").trim();
    if (!clean) return;
    const baseId = slugifyHeading(clean);
    const count = usedIds.get(baseId) || 0;
    usedIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
    headings.push({ id, text: clean, level });
  };

  if (Array.isArray(blocks) && blocks.length > 0) {
    for (const block of blocks) {
      if (block.type === "heading2" && block.text) {
        pushHeading(block.text, 2);
      } else if (block.type === "heading3" && block.text) {
        pushHeading(block.text, 3);
      }
    }
  }

  if (content && content.trim()) {
    const lines = content.split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("## ")) {
        pushHeading(trimmed.slice(3), 2);
      } else if (trimmed.startsWith("### ")) {
        pushHeading(trimmed.slice(4), 3);
      }
    }
  }

  return headings;
}

/**
 * Calculate estimated reading time in minutes from article text and blocks.
 */
export function calculateBlogReadTime(blog: Partial<Blog>): number {
  const parts: string[] = [
    blog.excerpt || "",
    blog.subtitle || "",
    blog.content || "",
    blog.additional_content || "",
  ];

  if (Array.isArray(blog.content_blocks)) {
    for (const b of blog.content_blocks) {
      if (b.text) parts.push(b.text);
      if (Array.isArray(b.items)) parts.push(b.items.join(" "));
      if (Array.isArray(b.rows)) parts.push(b.rows.flat().join(" "));
    }
  }

  const words = parts
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Validate Google Maps embed URL to ensure only trusted map embeds are rendered.
 */
export function isValidMapEmbedUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith("https://")) return false;
  return (
    trimmed.startsWith("https://www.google.com/maps/embed") ||
    trimmed.startsWith("https://maps.google.com/maps") ||
    trimmed.startsWith("https://www.openstreetmap.org/export/embed.html")
  );
}

/**
 * Convert a YouTube/Vimeo watch or embed URL into a safe embed URL, or return null if invalid.
 */
export function getSafeVideoEmbedUrl(url?: string | null): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed.startsWith("https://")) return null;

  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }

  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  return null;
}
