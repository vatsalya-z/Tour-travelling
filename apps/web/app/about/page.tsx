import React from "react";
import type { Metadata } from "next";
import { getAboutContent } from "@/lib/about-service";
import AboutPageClient from "./AboutPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { STATIC_PAGE_METADATA } from "@/data/seo/pageMetadata";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildFAQSchema,
  buildWebPageSchema,
} from "@/lib/seo/schema";

export const revalidate = 3600;

export const metadata: Metadata = buildPageMetadata({
  title: STATIC_PAGE_METADATA.about.title,
  useAbsoluteTitle: true,
  description: STATIC_PAGE_METADATA.about.description,
  path: STATIC_PAGE_METADATA.about.path,
  keywords: STATIC_PAGE_METADATA.about.keywords,
  ogImage: STATIC_PAGE_METADATA.about.ogImage,
  ogImageAlt: STATIC_PAGE_METADATA.about.ogImageAlt,
});

export default async function AboutPage() {
  const content = await getAboutContent();

  const schemas = [
    buildWebPageSchema({
      type: "AboutPage",
      title: STATIC_PAGE_METADATA.about.title,
      description: STATIC_PAGE_METADATA.about.description,
      path: "/about",
      image: content.hero.desktop_image || STATIC_PAGE_METADATA.about.ogImage,
    }),
    buildBreadcrumbSchema([
      { name: "Home", href: "/" },
      { name: "About Us", href: "/about" },
    ]),
    content.faqs?.items?.length ? buildFAQSchema(content.faqs.items) : null,
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <AboutPageClient initialContent={content} />
    </>
  );
}
