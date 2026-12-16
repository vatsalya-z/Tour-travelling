import React from "react";
import type { Metadata } from "next";
import PackagesPageClient from "./PackagesPageClient";
import JsonLd from "@/components/seo/JsonLd";
import FAQ from "@/components/seo/FAQ";
import { PACKAGES_FAQS, STATIC_PAGE_METADATA } from "@/data/seo/pageMetadata";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildTourCatalogItemListSchema,
  buildWebPageSchema,
} from "@/lib/seo/schema";
import { getAllPublishedTours } from "@/lib/tour-service";
import { getAllValidClusters } from "@/lib/seo/cluster-engine";

export const dynamic = "force-dynamic";

interface PackagesPageProps {
  searchParams?: Promise<{
    search?: string;
    destination?: string;
    state?: string;
    location?: string;
    city?: string;
    category?: string;
  }>;
}

export async function generateMetadata({ searchParams }: PackagesPageProps): Promise<Metadata> {
  const sp = searchParams ? await searchParams : {};
  const q = (sp.search || sp.destination || sp.state || sp.location || sp.city || "").trim().toLowerCase();
  const cat = (sp.category || "").trim();

  let title = "India Tour Packages | Kashmir, Odisha & Rajasthan Tours";
  let description = STATIC_PAGE_METADATA.packages.description;
  let ogImage = STATIC_PAGE_METADATA.packages.ogImage;

  if (q.includes("kashmir")) {
    title = cat
      ? `${cat.replace(/-/g, " ")} Kashmir Tour Packages | Srinagar, Gulmarg & Pahalgam`
      : "Kashmir Tour Packages | Srinagar, Gulmarg, Sonamarg & Pahalgam Holidays";
    description =
      "Explore curated Kashmir tour packages with Dal Lake houseboat stays, Shikara rides, Gulmarg Gondola, Sonamarg glaciers, and private transfers.";
    ogImage = "/images/packages/packages-hero-kashmir.webp";
  } else if (q.includes("odisha") || q.includes("odissa")) {
    title = cat
      ? `${cat.replace(/-/g, " ")} Odisha Tour Packages | Puri, Konark & Bhubaneswar`
      : "Odisha Tour Packages | Golden Triangle, Puri, Konark, Art & Nature Circuits";
    description =
      "Discover handcrafted Odisha tour packages covering Bhubaneswar, Shree Jagannath Puri, UNESCO Konark Sun Temple, Raghurajpur crafts, and Chilika wetlands.";
    ogImage = "/images/packages/packages-hero-odisha.webp";
  } else if (q.includes("rajasthan")) {
    title = cat
      ? `${cat.replace(/-/g, " ")} Rajasthan Tour Packages | Jaipur, Jodhpur & Udaipur`
      : "Rajasthan Tour Packages | Jaipur, Jodhpur & Udaipur Royal Heritage Holidays";
    description =
      "Book customizable Rajasthan heritage tour packages featuring Amber Fort, Mehrangarh Fort, Udaipur City Palace, Lake Pichola cruises, and private cabs.";
    ogImage = "/images/packages/packages-hero-rajasthan.webp";
  } else if (cat) {
    const cleanCat = cat.replace(/-/g, " ");
    title = `${cleanCat} Tour Packages in India | TourTripHolidays`;
    description = `Browse verified ${cleanCat.toLowerCase()} domestic tour packages across India with curated hotels, private transfers, and transparent pricing.`;
  }

  // Canonical strictly resolves to /packages to prevent query-parameter duplicate indexing
  return buildPageMetadata({
    title,
    description,
    path: "/packages",
    keywords: STATIC_PAGE_METADATA.packages.keywords,
    ogImage,
    ogImageAlt: title,
  });
}

export default async function PackagesPage() {
  const [publishedTours, { groups: clusterGroups }] = await Promise.all([
    getAllPublishedTours(),
    getAllValidClusters(),
  ]);

  const schemas = [
    buildWebPageSchema({
      type: "CollectionPage",
      title: STATIC_PAGE_METADATA.packages.title,
      description: STATIC_PAGE_METADATA.packages.description,
      path: "/packages",
      image: STATIC_PAGE_METADATA.packages.ogImage,
    }),
    buildBreadcrumbSchema([
      { name: "Home", href: "/" },
      { name: "Tour Packages", href: "/packages" },
    ]),
    buildTourCatalogItemListSchema(publishedTours),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <PackagesPageClient
        clusterGroups={clusterGroups}
        faqSlot={
          <FAQ
            badge="TOUR PACKAGES FAQ"
            heading="Tour Package Booking & Customization FAQs"
            subheading="Clear answers on package inclusions, pricing, customization, and domestic travel support across India."
            items={PACKAGES_FAQS}
            includeSchema={true}
          />
        }
      />
    </>
  );
}
