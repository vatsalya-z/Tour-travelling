import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTourBySlug, getRelatedTours } from "@/lib/tour-service";
import TourDetailClient from "./TourDetailClient";
import JsonLd from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildTourDetailSchema,
} from "@/lib/seo/schema";
import { getTourKeywordMapping } from "@/data/seo/keywordMap";
import { getAllValidClusters } from "@/lib/seo/cluster-engine";

export const dynamic = "force-dynamic";

interface TourPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams?: Promise<{
    preview?: string;
  }>;
}

/**
 * Dynamic SEO Metadata Generation for individual tour detail page.
 * Uses actual tour data from Supabase backend or verified catalog fallback.
 */
export async function generateMetadata({ params, searchParams }: TourPageProps): Promise<Metadata> {
  const { slug } = await params;
  const sParams = searchParams ? await searchParams : {};
  const isPreview = sParams.preview === "true";
  const tour = await getTourBySlug(slug, isPreview);

  if (!tour || (!isPreview && tour.status !== "published")) {
    return buildPageMetadata({
      title: "Tour Package Not Found",
      description: "The requested tour package could not be found or is no longer available.",
      path: `/tours/${slug}`,
      noIndex: true,
    });
  }

  const kwMap = getTourKeywordMapping(tour);
  const title = tour.meta_title?.trim() || `${tour.name} | TourTripHolidays`;
  const description =
    tour.meta_description?.trim() ||
    tour.short_description?.trim() ||
    tour.description?.slice(0, 160).trim() ||
    `Book ${tour.name} (${tour.nights}N/${tour.days}D) with TourTripHolidays. Verified hotels, private sightseeing transfers, and customizable itinerary.`;

  const keywords = tour.meta_keywords
    ? tour.meta_keywords.split(",").map((k) => k.trim()).filter(Boolean)
    : [kwMap.primaryKeyword, ...kwMap.secondaryKeywords];

  return buildPageMetadata({
    title,
    useAbsoluteTitle: true,
    description,
    path: `/tours/${tour.slug}`,
    keywords,
    ogImage: tour.cover_image || "/images/packages/kashmir-4n5d-cover.webp",
    ogImageAlt: `${tour.name} - ${tour.destination?.name || tour.state || "India"} Tour Package`,
    noIndex: isPreview,
  });
}

/**
 * Dynamic Tour Detail Page (Server Component).
 */
export default async function TourDetailPage({ params, searchParams }: TourPageProps) {
  const { slug } = await params;
  const sParams = searchParams ? await searchParams : {};
  const isPreview = sParams.preview === "true";
  const tour = await getTourBySlug(slug, isPreview);

  if (!tour || (!isPreview && tour.status !== "published")) {
    notFound();
  }

  const [relatedTours, { clusters }] = await Promise.all([
    getRelatedTours(tour, 4),
    getAllValidClusters(),
  ]);
  const destName = tour.destination?.name || tour.state || "India";

  const clusterLinks = clusters
    .filter((c) => c.tours.some((t) => t.id === tour.id))
    .slice(0, 8)
    .map((c) => ({
      label:
        c.clusterType === "state"
          ? `${c.stateName} Packages`
          : c.clusterType === "origin_city"
          ? `From ${c.cityName}`
          : `${c.cityName} Tours`,
      href: c.urlPath,
    }));

  const schemas = [
    buildTourDetailSchema(tour),
    buildBreadcrumbSchema([
      { name: "Home", href: "/" },
      { name: "Tour Packages", href: "/packages" },
      { name: destName, href: `/packages?search=${encodeURIComponent(destName)}` },
      { name: tour.name, href: `/tours/${tour.slug}` },
    ]),
    Array.isArray(tour.faqs) && tour.faqs.length > 0 ? buildFAQSchema(tour.faqs) : null,
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <TourDetailClient
        tour={tour}
        relatedTours={relatedTours}
        clusterLinks={clusterLinks}
      />
    </>
  );
}
