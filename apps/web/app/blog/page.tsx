import React from "react";
import type { Metadata } from "next";
import BlogPageClient from "./BlogPageClient";
import JsonLd from "@/components/seo/JsonLd";
import { STATIC_PAGE_METADATA } from "@/data/seo/pageMetadata";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: STATIC_PAGE_METADATA.blog.title,
  useAbsoluteTitle: true,
  description: STATIC_PAGE_METADATA.blog.description,
  path: STATIC_PAGE_METADATA.blog.path,
  keywords: STATIC_PAGE_METADATA.blog.keywords,
  ogImage: STATIC_PAGE_METADATA.blog.ogImage,
  ogImageAlt: STATIC_PAGE_METADATA.blog.ogImageAlt,
});

export default function BlogPage() {
  const schemas = [
    buildWebPageSchema({
      type: "CollectionPage",
      title: STATIC_PAGE_METADATA.blog.title,
      description: STATIC_PAGE_METADATA.blog.description,
      path: "/blog",
      image: STATIC_PAGE_METADATA.blog.ogImage,
    }),
    buildBreadcrumbSchema([
      { name: "Home", href: "/" },
      { name: "Travel Blog", href: "/blog" },
    ]),
  ];

  return (
    <>
      <JsonLd data={schemas} />
      <BlogPageClient />
    </>
  );
}
