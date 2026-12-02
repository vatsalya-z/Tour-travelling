import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopBar from "@/components/shared/TopBar";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import FloatingContact from "@/components/shared/FloatingContact";
import JsonLd from "@/components/seo/JsonLd";
import ClusterDetailClient from "./ClusterDetailClient";
import { getClusterByRoute } from "@/lib/seo/cluster-engine";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildTourCatalogItemListSchema,
} from "@/lib/seo/schema";
import { SITE_CONFIG } from "@/data/seo/pageMetadata";

export const dynamic = "force-dynamic";

interface ClusterPageProps {
  params: Promise<{
    clusterRoute: string;
    clusterSlug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ClusterPageProps): Promise<Metadata> {
  const { clusterRoute, clusterSlug } = await params;

  if (!clusterRoute.endsWith("-tour-packages")) {
    return buildPageMetadata({
      title: "Page Not Found",
      description: "The requested tour cluster page was not found.",
      path: `/${clusterRoute}/${clusterSlug}`,
      noIndex: true,
    });
  }

  const { cluster } = await getClusterByRoute(clusterRoute, clusterSlug);
  if (!cluster || cluster.tours.length === 0 || cluster.status !== "published") {
    return buildPageMetadata({
      title: "Tour Cluster Not Found",
      description: "The requested destination cluster page was not found.",
      path: `/${clusterRoute}/${clusterSlug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: cluster.seoTitle,
    useAbsoluteTitle: true,
    description: cluster.seoDescription,
    path: cluster.urlPath,
    keywords: [
      cluster.title,
      `${cluster.destinationName} tour packages`,
      cluster.cityName || cluster.stateName,
      "TourTripHolidays",
    ],
    ogImage: cluster.heroImage || "/images/hero/package-hero-section.png",
    ogImageAlt: `${cluster.title} - TourTripHolidays`,
  });
}

export default async function ClusterLandingPage({ params }: ClusterPageProps) {
  const { clusterRoute, clusterSlug } = await params;

  if (!clusterRoute.endsWith("-tour-packages")) {
    notFound();
  }

  const { cluster, group } = await getClusterByRoute(clusterRoute, clusterSlug);
  if (!cluster || cluster.tours.length === 0 || cluster.status !== "published") {
    notFound();
  }

  const breadcrumbItems = [
    { name: "Home", href: "/" },
    { name: "Tour Packages", href: "/packages" },
    {
      name: `${cluster.destinationName} Tours`,
      href: `/packages?search=${encodeURIComponent(cluster.destinationSlug)}`,
    },
    { name: cluster.cityName || cluster.stateName, href: cluster.urlPath },
  ];

  const touristDestinationSchema = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: cluster.cityName || cluster.stateName,
    description: cluster.seoDescription,
    url: `${SITE_CONFIG.url}${cluster.urlPath}`,
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: cluster.stateName,
    },
  };

  const schemas = [
    buildBreadcrumbSchema(breadcrumbItems),
    buildTourCatalogItemListSchema(cluster.tours),
    touristDestinationSchema,
    cluster.faqs.length > 0 ? buildFAQSchema(cluster.faqs) : null,
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <JsonLd data={schemas} />
      <TopBar />
      <Header />
      <ClusterDetailClient
        cluster={cluster}
        group={group}
        breadcrumbItems={breadcrumbItems}
      />
      <Footer />
      <FloatingContact />
    </div>
  );
}
