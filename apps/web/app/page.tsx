import React from "react";
import type { Metadata } from "next";
import HomePageClient from "./HomePageClient";
import JsonLd from "@/components/seo/JsonLd";
import FAQ from "@/components/seo/FAQ";
import { HOMEPAGE_FAQS, STATIC_PAGE_METADATA } from "@/data/seo/pageMetadata";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildTourCatalogItemListSchema, buildWebPageSchema } from "@/lib/seo/schema";
import { getAllPublishedTours } from "@/lib/tour-service";
import { getPublishedDestinations } from "@/lib/destination-service";
import { buildSearchCatalogIndex } from "@/lib/tour-search";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: STATIC_PAGE_METADATA.home.title,
  useAbsoluteTitle: true,
  description: STATIC_PAGE_METADATA.home.description,
  path: STATIC_PAGE_METADATA.home.path,
  keywords: STATIC_PAGE_METADATA.home.keywords,
  ogImage: STATIC_PAGE_METADATA.home.ogImage,
  ogImageAlt: STATIC_PAGE_METADATA.home.ogImageAlt,
});

export default async function HomePage() {
  const [publishedTours, publishedDestinations] = await Promise.all([
    getAllPublishedTours(),
    getPublishedDestinations(),
  ]);

  const initialSearchCatalog = buildSearchCatalogIndex(
    publishedTours,
    publishedDestinations
  );

  const homeSchemas = [
    buildWebPageSchema({
      type: "WebPage",
      title: STATIC_PAGE_METADATA.home.title,
      description: STATIC_PAGE_METADATA.home.description,
      path: "/",
      image: STATIC_PAGE_METADATA.home.ogImage,
    }),
    buildTourCatalogItemListSchema(publishedTours),
  ];

  return (
    <>
      <JsonLd data={homeSchemas} />
      <HomePageClient
        initialSearchCatalog={initialSearchCatalog}
        faqSlot={
          <FAQ
            badge="PLANNING YOUR INDIA HOLIDAY"
            heading="Frequently Asked Questions About Our Domestic Tours"
            subheading="Clear, direct answers on destinations, package inclusions, customization, and 24/7 traveler support."
            items={HOMEPAGE_FAQS}
            includeSchema={true}
          />
        }
      />
    </>
  );
}
