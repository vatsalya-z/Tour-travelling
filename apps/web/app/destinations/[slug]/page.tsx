import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopBar from "@/components/shared/TopBar";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import FloatingContact from "@/components/shared/FloatingContact";
import JsonLd from "@/components/seo/JsonLd";
import DestinationDetailClient from "./DestinationDetailClient";
import { getDestinationPageData } from "@/lib/destination-service";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildTourCatalogItemListSchema,
} from "@/lib/seo/schema";
import { SITE_CONFIG } from "@/data/seo/pageMetadata";

export const dynamic = "force-dynamic";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: DestinationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const pageData = await getDestinationPageData(slug);

  if (!pageData) {
    return buildPageMetadata({
      title: "Destination Not Found",
      description: "The requested destination page could not be found.",
      path: `/destinations/${slug}`,
      noIndex: true,
    });
  }

  const { destination } = pageData;
  const keywords = [
    destination.focus_keyword,
    ...(destination.secondary_keywords
      ? destination.secondary_keywords.split(",").map((s) => s.trim())
      : []),
    `${destination.name} tour packages`,
    `${destination.state} tours`,
    "TourTripHolidays",
  ].filter((k): k is string => Boolean(k));

  const metadata = buildPageMetadata({
    title:
      destination.meta_title ||
      `${destination.name} Tour Packages & Travel Guide | TourTripHolidays`,
    useAbsoluteTitle: Boolean(destination.meta_title),
    description:
      destination.meta_description ||
      destination.short_description ||
      destination.description ||
      `Explore ${destination.name}, ${destination.state} tour packages, top attractions, and travel guides with TourTripHolidays.`,
    path: `/destinations/${destination.slug}`,
    keywords,
    ogImage:
      destination.og_image ||
      destination.cover_image ||
      "/images/destinations/kashmir.jpg",
    ogImageAlt: `${destination.name} Tour Packages - TourTripHolidays`,
    noIndex: Boolean(destination.no_index),
  });

  if (destination.canonical_url) {
    return {
      ...metadata,
      alternates: {
        canonical: destination.canonical_url,
      },
    };
  }

  return metadata;
}

export default async function DestinationDetailPage({
  params,
}: DestinationPageProps) {
  const { slug } = await params;
  const pageData = await getDestinationPageData(slug);

  if (!pageData) {
    notFound();
  }

  const {
    destination,
    tours,
    nearbyDestinations,
    faqs,
    relatedBlogs,
    relatedClusterLinks,
  } = pageData;

  const breadcrumbItems = [
    { name: "Home", href: "/" },
    { name: "Destinations", href: "/destinations" },
    { name: destination.name, href: `/destinations/${destination.slug}` },
  ];

  const touristDestinationSchema = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: destination.name,
    description:
      destination.meta_description ||
      destination.short_description ||
      destination.description ||
      `${destination.name} in ${destination.state}`,
    url: `${SITE_CONFIG.url}/destinations/${destination.slug}`,
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: destination.state,
    },
  };

  const schemas = [
    buildBreadcrumbSchema(breadcrumbItems),
    touristDestinationSchema,
    tours.length > 0 ? buildTourCatalogItemListSchema(tours) : null,
    faqs.length > 0 ? buildFAQSchema(faqs) : null,
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <JsonLd data={schemas} />
      <TopBar />
      <Header />
      <DestinationDetailClient
        destination={destination}
        tours={tours}
        nearbyDestinations={nearbyDestinations}
        faqs={faqs}
        relatedBlogs={relatedBlogs}
        relatedClusterLinks={relatedClusterLinks}
        breadcrumbItems={breadcrumbItems}
      />
      <Footer />
      <FloatingContact />
    </div>
  );
}
