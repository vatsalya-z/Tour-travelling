import React from "react";
import type { Metadata } from "next";
import PackagesPageClient from "./PackagesPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { STATIC_PAGE_METADATA } from "@/data/seo/pageMetadata";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildTourCatalogItemListSchema,
  buildWebPageSchema,
} from "@/lib/seo/schema";
import { DEFAULT_TOURS } from "@/lib/tour-default-data";

interface PackagesPageProps {
  searchParams?: Promise<{
    search?: string;
    destination?: string;
    state?: string;
  }>;
}

export async function generateMetadata({ searchParams }: PackagesPageProps): Promise<Metadata> {
  const sp = searchParams ? await searchParams : {};
  const q = (sp.search || sp.destination || sp.state || "").trim().toLowerCase();

  let title = "India Tour Packages | Kashmir, Odisha, Rajasthan, Kerala & Himachal Tours";
  let description = STATIC_PAGE_METADATA.packages.description;
  let ogImage = STATIC_PAGE_METADATA.packages.ogImage;

  if (q.includes("kashmir")) {
    title = "Kashmir Tour Packages | Srinagar, Gulmarg, Sonamarg & Pahalgam Holidays";
    description =
      "Explore curated Kashmir tour packages with Dal Lake houseboat stays, Shikara rides, Gulmarg Gondola, Sonamarg glaciers, and private transfers.";
    ogImage = "/images/packages/packages-hero-kashmir.webp";
  } else if (q.includes("odisha") || q.includes("odissa")) {
    title = "Odisha Tour Packages | Golden Triangle, Puri, Konark, Art & Nature Circuits";
    description =
      "Discover handcrafted Odisha tour packages covering Bhubaneswar, Shree Jagannath Puri, UNESCO Konark Sun Temple, Raghurajpur crafts, and Chilika wetlands.";
    ogImage = "/images/packages/packages-hero-odisha.webp";
  } else if (q.includes("rajasthan")) {
    title = "Rajasthan Tour Packages | Jaipur, Jodhpur & Udaipur Royal Heritage Holidays";
    description =
      "Book customizable Rajasthan heritage tour packages featuring Amber Fort, Mehrangarh Fort, Udaipur City Palace, Lake Pichola cruises, and private cabs.";
    ogImage = "/images/packages/packages-hero-rajasthan.webp";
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

export default function PackagesPage() {
  const publishedTours = DEFAULT_TOURS.filter((t) => t.status === "published");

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
      <PackagesPageClient />
    </>
  );
}
