import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, User, ArrowRight, Compass } from "lucide-react";
import TopBar from "@/components/shared/TopBar";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import FloatingContact from "@/components/shared/FloatingContact";
import BlogCard from "@/components/blog/BlogCard";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import RelatedPages from "@/components/seo/RelatedPages";
import { getBlogBySlug, getRelatedBlogs } from "@/lib/blog-service";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBlogPostingSchema } from "@/lib/seo/schema";
import { getToursForBlog } from "@/lib/seo/internalLinks";

interface BlogDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    return buildPageMetadata({
      title: "Travel Article Not Found",
      description: "The requested travel article could not be found.",
      path: `/blog/${slug}`,
      noIndex: true,
    });
  }

  const title = blog.seo_title?.trim() || `${blog.title} | TourTripHolidays`;
  const description =
    blog.seo_description?.trim() ||
    blog.excerpt?.trim() ||
    blog.content.slice(0, 158).trim();

  const keywords = [
    blog.focus_keyword,
    blog.category,
    "India travel guide",
    "TourTripHolidays",
  ].filter(Boolean) as string[];

  return buildPageMetadata({
    title,
    useAbsoluteTitle: true,
    description,
    path: `/blog/${blog.slug}`,
    keywords,
    ogImage: blog.featured_image || "/images/blogs/blog-hero-banner.webp",
    ogImageAlt: blog.image_alt || blog.title,
    ogType: "article",
    publishedTime: blog.published_at || blog.created_at,
    modifiedTime: blog.updated_at || blog.published_at || blog.created_at,
    authors: [blog.author_name || "TourTripHolidays Editorial"],
  });
}

function renderFormattedContent(content: string) {
  const blocks = content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    if (block.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="text-xl sm:text-2xl font-extrabold text-[#082B50] tracking-tight mt-8 mb-3"
        >
          {block.replace(/^##\s+/, "")}
        </h2>
      );
    }

    if (block.startsWith("### ")) {
      return (
        <h3
          key={idx}
          className="text-lg sm:text-xl font-bold text-[#082B50] mt-6 mb-2"
        >
          {block.replace(/^###\s+/, "")}
        </h3>
      );
    }

    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const isBulletList = lines.length > 0 && lines.every((l) => l.startsWith("- "));

    if (isBulletList) {
      return (
        <ul key={idx} className="space-y-2.5 my-4 pl-5 list-disc text-slate-700 text-sm sm:text-base leading-relaxed">
          {lines.map((line, i) => {
            const clean = line.replace(/^-\s+/, "");
            const boldMatch = clean.match(/^\*\*([^*]+)\*\*(.*)$/);
            return (
              <li key={i}>
                {boldMatch ? (
                  <>
                    <strong className="font-bold text-[#082B50]">{boldMatch[1]}</strong>
                    {boldMatch[2]}
                  </>
                ) : (
                  clean
                )}
              </li>
            );
          })}
        </ul>
      );
    }

    return (
      <p key={idx} className="text-slate-700 text-sm sm:text-base leading-relaxed my-4">
        {block}
      </p>
    );
  });
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  const relatedBlogs = await getRelatedBlogs(blog, 3);
  const matchingTours = getToursForBlog(blog.slug, blog.category);
  const readMinutes = Math.max(3, Math.ceil((blog.content || "").split(/\s+/).length / 200));
  const publishedDate = new Date(blog.published_at || blog.created_at).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const breadcrumbItems = [
    { name: "Home", href: "/" },
    { name: "Travel Blog", href: "/blog" },
    { name: blog.title, href: `/blog/${blog.slug}` },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-[#10264A]">
      <JsonLd data={buildBlogPostingSchema(blog)} />
      <TopBar />
      <Header />
      <Breadcrumbs items={breadcrumbItems} />

      <main className="flex-1">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {/* Category & Meta Header */}
          <header className="mb-7">
            {blog.category && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-bold uppercase tracking-wider border border-[#DCEAF3] mb-4">
                <Compass className="w-3.5 h-3.5 text-[#F15A24]" />
                <span>{blog.category}</span>
              </span>
            )}

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-[#082B50] tracking-tight leading-[1.18]">
              {blog.title}
            </h1>

            {blog.excerpt && (
              <p className="mt-4 text-base sm:text-lg text-slate-600 font-medium leading-relaxed">
                {blog.excerpt}
              </p>
            )}

            <div className="mt-5 pt-4 border-t border-[#E5EAF1] flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#082B50]">
                <User className="w-4 h-4 text-[#F15A24]" />
                <span>{blog.author_name || "TourTripHolidays Editorial"}</span>
              </span>
              <span>•</span>
              <time
                dateTime={blog.published_at || blog.created_at}
                className="inline-flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4 text-[#F15A24]" />
                <span>{publishedDate}</span>
              </time>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#F15A24]" />
                <span>{readMinutes} min read</span>
              </span>
            </div>
          </header>

          {/* Featured Cover Image */}
          {blog.featured_image && (
            <figure className="relative w-full aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-100 border border-[#E5EAF1] shadow-xs mb-8">
              <Image
                src={blog.featured_image}
                alt={blog.image_alt || blog.title}
                fill
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                className="object-cover object-center"
              />
            </figure>
          )}

          {/* Structured Guide Content */}
          <div className="max-w-none">
            {renderFormattedContent(blog.content)}
          </div>

          {/* Author & Custom Trip CTA Card */}
          <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-[#082B50] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-md">
            <div className="max-w-xl">
              <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight">
                Inspired to Plan Your Own Trip?
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                Explore handcrafted domestic tour packages with verified stays, private chauffeur transfers, and 24/7 trip assistance across India.
              </p>
            </div>
            <Link
              href="/packages"
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#F15A24] hover:bg-[#d94815] text-white text-sm font-bold transition-colors shadow-sm"
            >
              <span>Explore Tour Packages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </article>

        {/* Contextual Silo Links to Matching Tour Packages */}
        <RelatedPages
          heading="Recommended Tour Packages for This Destination"
          subheading="Turn travel inspiration into a personalized itinerary with our curated packages."
          links={matchingTours}
        />

        {/* Related Travel Articles */}
        {relatedBlogs.length > 0 && (
          <section className="py-12 sm:py-16 bg-white border-t border-[#E5EAF1]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-center justify-between gap-4 mb-8">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#082B50] tracking-tight">
                  More India Travel Guides
                </h2>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#F15A24] hover:text-[#d94815]"
                >
                  <span>All Articles</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedBlogs.map((rel) => (
                  <BlogCard key={rel.id} blog={rel} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
