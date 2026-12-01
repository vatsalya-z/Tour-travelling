import { SITE_CONFIG } from "@/data/seo/pageMetadata";

/**
 * Normalizes any relative path or URL into a clean, canonical HTTPS URL
 * on the preferred production domain (https://tourtripholidays.com).
 */
export function getCanonicalUrl(path: string = "/"): string {
  const baseUrl = SITE_CONFIG.url;
  if (!path || path === "/") {
    return baseUrl;
  }

  // Strip query strings and hash fragments from canonical URLs
  const cleanPath = path.split("?")[0].split("#")[0].trim();
  const normalizedPath = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
  const withoutTrailingSlash =
    normalizedPath.length > 1 ? normalizedPath.replace(/\/+$/, "") : normalizedPath;

  return `${baseUrl}${withoutTrailingSlash.toLowerCase()}`;
}

/**
 * Resolves a local public asset path or external URL to an absolute HTTPS URL
 * suitable for OpenGraph, Twitter Cards, and Schema.org ImageObject fields.
 */
export function resolveAbsoluteAssetUrl(urlOrPath?: string | null): string {
  if (!urlOrPath || !urlOrPath.trim()) {
    return `${SITE_CONFIG.url}${SITE_CONFIG.defaultOgImage}`;
  }
  const trimmed = urlOrPath.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${SITE_CONFIG.url}${normalized}`;
}
