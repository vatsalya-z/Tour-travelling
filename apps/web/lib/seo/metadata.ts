import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/seo/pageMetadata";
import { getCanonicalUrl, resolveAbsoluteAssetUrl } from "./canonical";

export interface BuildMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImage?: string | null;
  ogImageAlt?: string;
  ogType?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  authors?: string[];
  noIndex?: boolean;
  useAbsoluteTitle?: boolean;
}

/**
 * Generates complete, standardized Next.js Metadata for any static or dynamic page.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
  ogImage,
  ogImageAlt,
  ogType = "website",
  publishedTime,
  modifiedTime,
  authors,
  noIndex = false,
  useAbsoluteTitle = false,
}: BuildMetadataOptions): Metadata {
  const canonicalUrl = getCanonicalUrl(path);
  const resolvedOgImage = resolveAbsoluteAssetUrl(ogImage);
  const resolvedAlt = ogImageAlt || title;

  return {
    title: useAbsoluteTitle ? { absolute: title } : title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: SITE_CONFIG.name,
      locale: SITE_CONFIG.locale,
      type: ogType,
      ...(ogType === "article" && publishedTime ? { publishedTime } : {}),
      ...(ogType === "article" && modifiedTime ? { modifiedTime } : {}),
      ...(ogType === "article" && authors ? { authors } : {}),
      images: [
        {
          url: resolvedOgImage,
          width: 1200,
          height: 630,
          alt: resolvedAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [resolvedOgImage],
    },
  };
}
