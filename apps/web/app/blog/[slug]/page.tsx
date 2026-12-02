import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopBar from "@/components/shared/TopBar";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import FloatingContact from "@/components/shared/FloatingContact";
import JsonLd from "@/components/seo/JsonLd";
import BlogDetailClient from "./BlogDetailClient";
import { getBlogBySlug, getRelatedBlogs } from "@/lib/blog-service";
import {
  extractBlogHeadings,
  calculateBlogReadTime,
} from "@/lib/blog-toc";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildFAQSchema,
} from "@/lib/seo/schema";
import { getToursForBlog } from "@/lib/seo/internalLinks";

export const dynamic = "force-dynamic";

interface BlogDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams?: Promise<{
    preview?: string;
  }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const sParams = searchParams ? await searchParams : {};
  const isPreview = sParams.preview === "true";

  const blog = await getBlogBySlug(slug, isPreview);

  if (!blog) {
    return buildPageMetadata({
      title: "Travel Article Not Found",
      description: "The requested travel article could not be found.",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  const title =
    blog.og_title?.trim() ||
    blog.seo_title?.trim() ||
    `${blog.title} | TourTripHolidays`;
  const description =
    blog.og_description?.trim() ||
    blog.seo_description?.trim() ||
    blog.excerpt?.trim() ||
    (blog.content || "").slice(0, 158).trim();

  const secondary = blog.secondary_keywords
    ? blog.secondary_keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean)
    : [];

  const keywords = [
    blog.focus_keyword,
    ...secondary,
    ...(blog.tags || []),
    blog.category,
    "India travel guide",
    "TourTripHolidays",
  ].filter(Boolean) as string[];

  const metadata = buildPageMetadata({
    title,
    useAbsoluteTitle: true,
    description,
    path: `/blog/${blog.slug}`,
    keywords,
    ogImage:
      blog.og_image?.trim() ||
      blog.featured_image ||
      "/images/blogs/blog-hero-banner.webp",
    ogImageAlt: blog.image_alt || blog.title,
    ogType: "article",
    publishedTime: blog.published_at || blog.created_at,
    modifiedTime: blog.updated_at || blog.published_at || blog.created_at,
    authors: [blog.author_name || "TourTripHolidays Editorial"],
    noIndex: isPreview || Boolean(blog.no_index) || blog.status !== "PUBLISHED",
  });

  if (blog.canonical_url?.trim()) {
    metadata.alternates = {
      ...metadata.alternates,
      canonical: blog.canonical_url.trim(),
    };
  }

  return metadata;
}

export default async function BlogDetailPage({
  params,
  searchParams,
}: BlogDetailPageProps) {
  const { slug } = await params;
  const sParams = searchParams ? await searchParams : {};
  const isPreview = sParams.preview === "true";

  const blog = await getBlogBySlug(slug, isPreview);

  if (!blog) {
    notFound();
  }

  const relatedBlogs = await getRelatedBlogs(blog, 3);
  const matchingTours = getToursForBlog(blog.slug, blog.category);
  const headings = extractBlogHeadings(
    blog.content || "",
    blog.content_blocks || []
  );
  const readMinutes = blog.read_time || calculateBlogReadTime(blog);

  const activeFaqs = (blog.faqs || []).filter(
    (f) => f.active !== false && f.question?.trim() && f.answer?.trim()
  );

  const breadcrumbItems = [
    { name: "Home", href: "/" },
    { name: "Travel Blog", href: "/blog" },
    { name: blog.title, href: `/blog/${blog.slug}` },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-[#10264A]">
      <JsonLd data={buildBlogPostingSchema(blog)} />
      <JsonLd data={buildBreadcrumbSchema(breadcrumbItems)} />
      {activeFaqs.length > 0 && <JsonLd data={buildFAQSchema(activeFaqs)} />}

      <TopBar />
      <Header />

      <BlogDetailClient
        blog={blog}
        relatedBlogs={relatedBlogs}
        headings={headings}
        readMinutes={readMinutes}
        isPreview={isPreview}
        breadcrumbItems={breadcrumbItems}
        relatedLinks={matchingTours}
      />

      <Footer />
      <FloatingContact />
    </div>
  );
}
