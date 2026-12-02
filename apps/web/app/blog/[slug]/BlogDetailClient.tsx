"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp,
  ListTree,
  CheckCircle2,
  MapPin,
  ExternalLink,
  Sparkles,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import {
  Blog,
  BlogContentBlock,
  BlogCtaConfig,
  BlogSectionKey,
} from "@/types/blog";
import {
  TocHeading,
  slugifyHeading,
  getSafeVideoEmbedUrl,
  isValidMapEmbedUrl,
} from "@/lib/blog-toc";
import { InternalLinkItem } from "@/data/seo/internalLinkMap";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import FAQ from "@/components/seo/FAQ";
import RelatedPages from "@/components/seo/RelatedPages";
import BlogCard from "@/components/blog/BlogCard";
import EnquiryModal from "@/components/shared/EnquiryModal";

interface BlogDetailClientProps {
  blog: Blog;
  relatedBlogs: Blog[];
  headings: TocHeading[];
  readMinutes: number;
  isPreview?: boolean;
  breadcrumbItems: { name: string; href: string }[];
  relatedLinks: InternalLinkItem[];
}

const DEFAULT_SECTION_ORDER: BlogSectionKey[] = [
  "content",
  "cta",
  "related_blogs",
  "faqs",
  "location",
  "additional",
];

function sanitizeLinkUrl(rawUrl?: string | null): string {
  if (!rawUrl) return "#";
  const trimmed = rawUrl.trim();
  if (/^(https?:\/\/|\/|#)/i.test(trimmed)) return trimmed;
  return "#";
}

function renderInlineMarkdown(text: string, keyPrefix: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-bold text-[#082B50]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      tokens.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      tokens.push(
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="bg-[#EAF6FC] text-[#082B50] px-1.5 py-0.5 rounded text-[13px] font-mono"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const href = sanitizeLinkUrl(linkMatch[2]);
        const isExternal = href.startsWith("http");
        tokens.push(
          isExternal ? (
            <a
              key={`${keyPrefix}-a-${idx}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F15A24] underline decoration-[#F15A24]/40 underline-offset-2 font-semibold hover:text-[#d94a17]"
            >
              {linkMatch[1]}
            </a>
          ) : (
            <Link
              key={`${keyPrefix}-a-${idx}`}
              href={href}
              className="text-[#F15A24] underline decoration-[#F15A24]/40 underline-offset-2 font-semibold hover:text-[#d94a17]"
            >
              {linkMatch[1]}
            </Link>
          )
        );
      } else {
        tokens.push(token);
      }
    }
    lastIndex = pattern.lastIndex;
    idx++;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }
  return tokens;
}

function MarkdownArticleRenderer({
  content,
  keyPrefix = "md",
}: {
  content: string;
  keyPrefix?: string;
}) {
  if (!content || !content.trim()) return null;

  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;
  let blockIndex = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Markdown table
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const tableRows: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim().startsWith("|") &&
        lines[i].trim().endsWith("|")
      ) {
        tableRows.push(lines[i].trim());
        i++;
      }

      if (tableRows.length >= 2 && /^\|[\s:|-]+\|$/.test(tableRows[1])) {
        const headers = tableRows[0]
          .slice(1, -1)
          .split("|")
          .map((c) => c.trim());
        const bodyRows = tableRows.slice(2).map((row) =>
          row
            .slice(1, -1)
            .split("|")
            .map((c) => c.trim())
        );

        elements.push(
          <div
            key={`${keyPrefix}-tbl-${blockIndex++}`}
            className="my-6 overflow-x-auto rounded-xl border border-[#DCEAF3] shadow-xs"
          >
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-[#EAF6FC] text-[#082B50]">
                <tr>
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-4 py-3 font-bold border-b border-[#DCEAF3] whitespace-nowrap"
                    >
                      {renderInlineMarkdown(h, `${keyPrefix}-th-${blockIndex}-${hIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bodyRows.map((cells, rIdx) => (
                  <tr
                    key={rIdx}
                    className={rIdx % 2 === 1 ? "bg-[#F5F8FC]" : "bg-white"}
                  >
                    {cells.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-4 py-3 border-b border-[#E5EAF1] text-slate-700"
                      >
                        {renderInlineMarkdown(
                          cell,
                          `${keyPrefix}-td-${blockIndex}-${rIdx}-${cIdx}`
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      } else {
        i -= tableRows.length - 1;
      }
    }

    // Video embed @[video](url)
    const videoMatch = trimmed.match(/^@\[video\]\((.*?)\)$/i);
    if (videoMatch) {
      const embedUrl = getSafeVideoEmbedUrl(videoMatch[1]);
      if (embedUrl) {
        elements.push(
          <div
            key={`${keyPrefix}-vid-${blockIndex++}`}
            className="my-7 aspect-video rounded-2xl overflow-hidden border border-[#DCEAF3] bg-slate-900 shadow-sm"
          >
            <iframe
              src={embedUrl}
              title="Embedded travel video"
              className="w-full h-full"
              allowFullScreen
              loading="lazy"
            />
          </div>
        );
      }
      i++;
      continue;
    }

    // Image ![alt](url)
    const imgMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
    if (imgMatch) {
      const altText = imgMatch[1] || "Travel article image";
      const imgUrl = sanitizeLinkUrl(imgMatch[2]);
      if (imgUrl !== "#") {
        elements.push(
          <figure
            key={`${keyPrefix}-img-${blockIndex++}`}
            className="my-7 rounded-2xl overflow-hidden border border-[#DCEAF3] bg-white shadow-xs"
          >
            <div className="relative w-full aspect-[16/9] bg-slate-100">
              <Image
                src={imgUrl}
                alt={altText}
                fill
                unoptimized={
                  imgUrl.startsWith("http") &&
                  !imgUrl.includes("supabase.co") &&
                  !imgUrl.includes("unsplash.com")
                }
                sizes="(max-width: 768px) 100vw, 896px"
                className="object-cover"
              />
            </div>
            {imgMatch[1] && (
              <figcaption className="px-4 py-2.5 text-xs text-slate-500 text-center bg-[#F8FAFC] border-t border-[#E5EAF1]">
                {imgMatch[1]}
              </figcaption>
            )}
          </figure>
        );
      }
      i++;
      continue;
    }

    // Headings
    if (trimmed.startsWith("### ")) {
      const text = trimmed.slice(4).trim();
      const id = slugifyHeading(text);
      elements.push(
        <h3
          key={`${keyPrefix}-h3-${blockIndex++}`}
          id={id}
          className="scroll-mt-24 text-lg sm:text-xl font-bold text-[#082B50] mt-7 mb-3 tracking-tight"
        >
          {renderInlineMarkdown(text, `${keyPrefix}-h3-${blockIndex}`)}
        </h3>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      const text = trimmed.slice(3).trim();
      const id = slugifyHeading(text);
      elements.push(
        <h2
          key={`${keyPrefix}-h2-${blockIndex++}`}
          id={id}
          className="scroll-mt-24 text-xl sm:text-2xl font-extrabold text-[#082B50] mt-10 mb-4 pb-2 border-b border-[#E5EAF1] tracking-tight"
        >
          {renderInlineMarkdown(text, `${keyPrefix}-h2-${blockIndex}`)}
        </h2>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("# ")) {
      const text = trimmed.slice(2).trim();
      elements.push(
        <h2
          key={`${keyPrefix}-h1-${blockIndex++}`}
          className="text-2xl sm:text-3xl font-extrabold text-[#082B50] mt-10 mb-4 tracking-tight"
        >
          {renderInlineMarkdown(text, `${keyPrefix}-h1-${blockIndex}`)}
        </h2>
      );
      i++;
      continue;
    }

    // Callout box > [!NOTE] ...
    const calloutMatch = trimmed.match(
      /^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING)\]\s*(.*)$/i
    );
    if (calloutMatch) {
      const badge = calloutMatch[1].toUpperCase();
      const calloutLines = [calloutMatch[2]].filter(Boolean);
      i++;
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        calloutLines.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <div
          key={`${keyPrefix}-call-${blockIndex++}`}
          className="my-6 rounded-2xl border border-[#DCEAF3] bg-[#EAF6FC]/80 p-5"
        >
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F15A24] mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{badge}</span>
          </div>
          <p className="text-sm sm:text-base text-[#082B50] leading-relaxed font-medium">
            {renderInlineMarkdown(
              calloutLines.join(" "),
              `${keyPrefix}-call-${blockIndex}`
            )}
          </p>
        </div>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <blockquote
          key={`${keyPrefix}-q-${blockIndex++}`}
          className="my-6 border-l-4 border-[#F15A24] bg-[#F5F8FC] px-5 py-4 rounded-r-xl text-[#082B50] italic text-base leading-relaxed"
        >
          {renderInlineMarkdown(
            quoteLines.join(" "),
            `${keyPrefix}-q-${blockIndex}`
          )}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <ul
          key={`${keyPrefix}-ul-${blockIndex++}`}
          className="my-5 space-y-2.5 pl-5 list-disc marker:text-[#F15A24] text-[#172B4D] text-[15px] sm:text-base leading-relaxed"
        >
          {items.map((item, idx) => (
            <li key={idx}>
              {renderInlineMarkdown(item, `${keyPrefix}-ul-${blockIndex}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s/, ""));
        i++;
      }
      elements.push(
        <ol
          key={`${keyPrefix}-ol-${blockIndex++}`}
          className="my-5 space-y-2.5 pl-5 list-decimal marker:font-bold marker:text-[#082B50] text-[#172B4D] text-[15px] sm:text-base leading-relaxed"
        >
          {items.map((item, idx) => (
            <li key={idx}>
              {renderInlineMarkdown(item, `${keyPrefix}-ol-${blockIndex}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard paragraph
    elements.push(
      <p
        key={`${keyPrefix}-p-${blockIndex++}`}
        className="my-4 text-[#172B4D] text-[15px] sm:text-[16.5px] leading-[1.8]"
      >
        {renderInlineMarkdown(trimmed, `${keyPrefix}-p-${blockIndex}`)}
      </p>
    );
    i++;
  }

  return <div className="space-y-1">{elements}</div>;
}

export default function BlogDetailClient({
  blog,
  relatedBlogs,
  headings,
  readMinutes,
  isPreview = false,
  breadcrumbItems,
  relatedLinks,
}: BlogDetailClientProps) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [tocOpen, setTocOpen] = useState(true);
  const [activeHeadingId, setActiveHeadingId] = useState<string>("");

  const hiddenTocIds = useMemo(
    () => new Set(blog.toc_settings?.hidden_ids || []),
    [blog.toc_settings]
  );

  const visibleHeadings = useMemo(
    () => headings.filter((h) => !hiddenTocIds.has(h.id)),
    [headings, hiddenTocIds]
  );

  const showToc =
    blog.toc_settings?.enabled !== false && visibleHeadings.length > 0;

  useEffect(() => {
    if (!showToc || visibleHeadings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.find((entry) => entry.isIntersecting);
        if (intersecting?.target?.id) {
          setActiveHeadingId(intersecting.target.id);
        }
      },
      { rootMargin: "-90px 0px -65% 0px", threshold: 0.1 }
    );

    visibleHeadings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [showToc, visibleHeadings]);

  const handleTocClick = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveHeadingId(id);
    }
  };

  const activeFaqs = useMemo(
    () =>
      (blog.faqs || [])
        .filter((f) => f.active !== false && f.question?.trim() && f.answer?.trim())
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [blog.faqs]
  );

  const sectionOrder = useMemo<BlogSectionKey[]>(() => {
    const raw = Array.isArray(blog.section_order) && blog.section_order.length > 0
      ? blog.section_order
      : DEFAULT_SECTION_ORDER;
    const valid = raw.filter((s): s is BlogSectionKey =>
      DEFAULT_SECTION_ORDER.includes(s)
    );
    DEFAULT_SECTION_ORDER.forEach((s) => {
      if (!valid.includes(s)) valid.push(s);
    });
    return valid;
  }, [blog.section_order]);

  const heroGallery = useMemo(() => {
    const list = (blog.hero_images || []).filter((img) => img.url?.trim());
    if (list.length > 0) return list;
    if (blog.featured_image?.trim()) {
      return [
        {
          url: blog.featured_image,
          alt: blog.image_alt || blog.title,
        },
      ];
    }
    return [];
  }, [blog.hero_images, blog.featured_image, blog.image_alt, blog.title]);

  const formattedDate = blog.published_at
    ? new Date(blog.published_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  const renderCtaBanner = (cta: BlogCtaConfig, key: string) => {
    const heading = cta.heading?.trim() || "Plan Your Custom Trip With TourTripHolidays";
    const description =
      cta.description?.trim() ||
      "Speak with our destination specialists for curated itineraries, verified stays, and transparent pricing.";
    const primaryText = cta.primary_text?.trim() || "Get Free Quote";
    const primaryUrl = cta.primary_url?.trim() || "#enquire";
    const secondaryText = cta.secondary_text?.trim();
    const secondaryUrl = cta.secondary_url?.trim() || "/packages";

    const renderActionBtn = (
      label: string,
      url: string,
      variant: "primary" | "secondary"
    ) => {
      const baseClass =
        variant === "primary"
          ? "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F15A24] hover:bg-[#d94a17] text-white font-bold text-sm shadow-md transition-all cursor-pointer"
          : "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-all cursor-pointer";

      if (url === "#enquire") {
        return (
          <button
            type="button"
            onClick={() => setEnquiryOpen(true)}
            className={baseClass}
          >
            <span>{label}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        );
      }

      return (
        <Link href={sanitizeLinkUrl(url)} className={baseClass}>
          <span>{label}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      );
    };

    return (
      <section
        key={key}
        className="my-10 relative overflow-hidden rounded-2xl bg-[#082B50] text-white p-6 sm:p-8 md:p-10 shadow-lg border border-[#0b3969]"
      >
        {cta.background_image?.trim() && (
          <>
            <Image
              src={cta.background_image}
              alt={heading}
              fill
              unoptimized
              className="object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#082B50] via-[#082B50]/90 to-[#082B50]/75" />
          </>
        )}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-[#F15A24]/20 text-[#F15A24] border border-[#F15A24]/30 text-[11px] font-bold uppercase tracking-wider mb-3">
              Personalized Travel Planning
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-200 mt-2 leading-relaxed">
              {description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {renderActionBtn(primaryText, primaryUrl, "primary")}
            {secondaryText &&
              renderActionBtn(secondaryText, secondaryUrl, "secondary")}
          </div>
        </div>
      </section>
    );
  };

  const renderContentBlock = (block: BlogContentBlock, idx: number) => {
    switch (block.type) {
      case "heading2":
        if (!block.text?.trim()) return null;
        return (
          <h2
            key={block.id || idx}
            id={slugifyHeading(block.text)}
            className="scroll-mt-24 text-xl sm:text-2xl font-extrabold text-[#082B50] mt-10 mb-4 pb-2 border-b border-[#E5EAF1] tracking-tight"
          >
            {block.text}
          </h2>
        );
      case "heading3":
        if (!block.text?.trim()) return null;
        return (
          <h3
            key={block.id || idx}
            id={slugifyHeading(block.text)}
            className="scroll-mt-24 text-lg sm:text-xl font-bold text-[#082B50] mt-7 mb-3 tracking-tight"
          >
            {block.text}
          </h3>
        );
      case "paragraph":
        if (!block.text?.trim()) return null;
        return (
          <p
            key={block.id || idx}
            className="my-4 text-[#172B4D] text-[15px] sm:text-[16.5px] leading-[1.8]"
          >
            {renderInlineMarkdown(block.text, `blk-p-${idx}`)}
          </p>
        );
      case "list":
        if (!block.items?.length) return null;
        return (
          <ul
            key={block.id || idx}
            className="my-5 space-y-2.5 pl-5 list-disc marker:text-[#F15A24] text-[#172B4D] text-[15px] sm:text-base leading-relaxed"
          >
            {block.items.filter(Boolean).map((item, i) => (
              <li key={i}>{renderInlineMarkdown(item, `blk-ul-${idx}-${i}`)}</li>
            ))}
          </ul>
        );
      case "ordered_list":
        if (!block.items?.length) return null;
        return (
          <ol
            key={block.id || idx}
            className="my-5 space-y-2.5 pl-5 list-decimal marker:font-bold marker:text-[#082B50] text-[#172B4D] text-[15px] sm:text-base leading-relaxed"
          >
            {block.items.filter(Boolean).map((item, i) => (
              <li key={i}>{renderInlineMarkdown(item, `blk-ol-${idx}-${i}`)}</li>
            ))}
          </ol>
        );
      case "quote":
        if (!block.text?.trim()) return null;
        return (
          <blockquote
            key={block.id || idx}
            className="my-6 border-l-4 border-[#F15A24] bg-[#F5F8FC] px-5 py-4 rounded-r-xl text-[#082B50] italic text-base leading-relaxed"
          >
            {renderInlineMarkdown(block.text, `blk-q-${idx}`)}
          </blockquote>
        );
      case "callout":
        if (!block.text?.trim()) return null;
        return (
          <div
            key={block.id || idx}
            className="my-6 rounded-2xl border border-[#DCEAF3] bg-[#EAF6FC]/80 p-5"
          >
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F15A24] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Travel Highlight</span>
            </div>
            <p className="text-sm sm:text-base text-[#082B50] leading-relaxed font-medium">
              {renderInlineMarkdown(block.text, `blk-call-${idx}`)}
            </p>
          </div>
        );
      case "image":
        if (!block.url?.trim()) return null;
        return (
          <figure
            key={block.id || idx}
            className="my-7 rounded-2xl overflow-hidden border border-[#DCEAF3] bg-white shadow-xs"
          >
            <div className="relative w-full aspect-[16/9] bg-slate-100">
              <Image
                src={block.url}
                alt={block.alt || block.caption || blog.title}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 896px"
                className="object-cover"
              />
            </div>
            {block.caption && (
              <figcaption className="px-4 py-2.5 text-xs text-slate-500 text-center bg-[#F8FAFC] border-t border-[#E5EAF1]">
                {block.caption}
              </figcaption>
            )}
          </figure>
        );
      case "gallery": {
        const imgs = (block.images || []).filter((img) => img.url?.trim());
        if (imgs.length === 0) return null;
        return (
          <div
            key={block.id || idx}
            className="my-7 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {imgs.map((img, gIdx) => (
              <figure
                key={gIdx}
                className="rounded-xl overflow-hidden border border-[#DCEAF3] bg-white"
              >
                <div className="relative w-full aspect-[16/10] bg-slate-100">
                  <Image
                    src={img.url}
                    alt={img.alt || img.caption || `${blog.title} photo ${gIdx + 1}`}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                {img.caption && (
                  <figcaption className="px-3 py-2 text-xs text-slate-500 bg-[#F8FAFC]">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        );
      }
      case "table": {
        const headers = block.headers || [];
        const rows = block.rows || [];
        if (headers.length === 0 && rows.length === 0) return null;
        return (
          <div
            key={block.id || idx}
            className="my-6 overflow-x-auto rounded-xl border border-[#DCEAF3] shadow-xs"
          >
            <table className="w-full text-left text-sm border-collapse">
              {headers.length > 0 && (
                <thead className="bg-[#EAF6FC] text-[#082B50]">
                  <tr>
                    {headers.map((h, hIdx) => (
                      <th
                        key={hIdx}
                        className="px-4 py-3 font-bold border-b border-[#DCEAF3]"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={rIdx % 2 === 1 ? "bg-[#F5F8FC]" : "bg-white"}
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-4 py-3 border-b border-[#E5EAF1] text-slate-700"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      case "video": {
        const embedUrl = getSafeVideoEmbedUrl(block.url);
        if (!embedUrl) return null;
        return (
          <div
            key={block.id || idx}
            className="my-7 aspect-video rounded-2xl overflow-hidden border border-[#DCEAF3] bg-slate-900 shadow-sm"
          >
            <iframe
              src={embedUrl}
              title={block.caption || "Embedded video"}
              className="w-full h-full"
              allowFullScreen
              loading="lazy"
            />
          </div>
        );
      }
      case "cta":
        return block.cta ? renderCtaBanner(block.cta, block.id || `blk-cta-${idx}`) : null;
      default:
        return null;
    }
  };

  const renderSection = (sectionKey: BlogSectionKey) => {
    switch (sectionKey) {
      case "content": {
        const gallery = (blog.gallery_images || []).filter((img) =>
          img.url?.trim()
        );
        const blocks = blog.content_blocks || [];

        return (
          <div key="section-content">
            {blog.content?.trim() && (
              <MarkdownArticleRenderer content={blog.content} keyPrefix="main" />
            )}

            {blocks.length > 0 && (
              <div className="mt-6">
                {blocks.map((block, idx) => renderContentBlock(block, idx))}
              </div>
            )}

            {gallery.length > 0 && (
              <section className="my-10">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#082B50] mb-4 pb-2 border-b border-[#E5EAF1]">
                  Photo Gallery
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {gallery.map((img, idx) => (
                    <figure
                      key={idx}
                      className="rounded-2xl overflow-hidden border border-[#DCEAF3] bg-white shadow-xs group"
                    >
                      <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                        <Image
                          src={img.url}
                          alt={
                            img.alt ||
                            img.caption ||
                            `${blog.title} gallery image ${idx + 1}`
                          }
                          fill
                          unoptimized
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      {img.caption && (
                        <figcaption className="px-3 py-2 text-xs text-slate-600 bg-[#F8FAFC] border-t border-[#E5EAF1]">
                          {img.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>
        );
      }

      case "cta": {
        const cta = blog.cta_config;
        if (!cta || cta.enabled === false) return null;
        const hasCustomCta =
          Boolean(cta.heading?.trim()) ||
          Boolean(cta.description?.trim()) ||
          cta.enabled === true;
        if (!hasCustomCta) return null;
        return renderCtaBanner(cta, "section-cta");
      }

      case "related_blogs": {
        if (!relatedBlogs || relatedBlogs.length === 0) return null;
        return (
          <section key="section-related-blogs" className="my-12">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F15A24]">
                  Keep Reading
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#082B50] tracking-tight">
                  Related Travel Guides
                </h2>
              </div>
              <Link
                href="/blog"
                className="text-xs sm:text-sm font-bold text-[#082B50] hover:text-[#F15A24] inline-flex items-center gap-1 transition-colors"
              >
                <span>All Blogs</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedBlogs.map((relBlog) => (
                <BlogCard key={relBlog.id} blog={relBlog} />
              ))}
            </div>
          </section>
        );
      }

      case "faqs": {
        if (activeFaqs.length === 0) return null;
        return (
          <div key="section-faqs" className="my-10">
            <FAQ
              badge="Reader Questions"
              heading="Frequently Asked Questions"
              subheading="Quick answers to common travel planning questions related to this guide."
              items={activeFaqs.map((f) => ({
                question: f.question,
                answer: f.answer,
              }))}
              includeSchema={false}
            />
          </div>
        );
      }

      case "location": {
        const loc = blog.location_config;
        if (!loc?.enabled) return null;
        const validEmbed = isValidMapEmbedUrl(loc.map_embed_url);
        if (!validEmbed && !loc.name?.trim()) return null;

        const mapsExternalUrl =
          loc.latitude && loc.longitude
            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${loc.latitude},${loc.longitude}`
              )}`
            : loc.name
            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                loc.name
              )}`
            : null;

        return (
          <section
            key="section-location"
            className="my-12 rounded-2xl border border-[#DCEAF3] bg-white overflow-hidden shadow-xs"
          >
            <div className="grid grid-cols-1 md:grid-cols-5">
              <div className="md:col-span-2 p-6 sm:p-8 flex flex-col justify-between bg-[#F8FAFC] border-b md:border-b-0 md:border-r border-[#E5EAF1]">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F15A24] mb-2">
                    <MapPin className="w-4 h-4" />
                    <span>{loc.heading?.trim() || "Destination Location"}</span>
                  </div>
                  {loc.name && (
                    <h2 className="text-xl font-extrabold text-[#082B50] mb-3">
                      {loc.name}
                    </h2>
                  )}
                  {loc.description && (
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {loc.description}
                    </p>
                  )}
                  {loc.latitude && loc.longitude && (
                    <p className="text-xs font-mono text-slate-500 mb-4">
                      Coordinates: {loc.latitude}, {loc.longitude}
                    </p>
                  )}
                </div>

                {mapsExternalUrl && (
                  <a
                    href={mapsExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#082B50] hover:bg-[#0d3a6b] text-white text-xs font-bold transition-colors w-fit"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <div className="md:col-span-3 min-h-[260px] sm:min-h-[320px] bg-slate-100">
                {validEmbed && loc.map_embed_url ? (
                  <iframe
                    src={loc.map_embed_url}
                    title={loc.name || "Destination Map"}
                    className="w-full h-full min-h-[260px] sm:min-h-[320px] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-6 text-center text-slate-500">
                    <MapPin className="w-8 h-8 text-[#F15A24] mb-2 opacity-75" />
                    <p className="text-sm font-semibold text-[#082B50]">
                      {loc.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Use the button to view directions on Google Maps.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      }

      case "additional": {
        if (!blog.additional_content?.trim()) return null;
        return (
          <section
            key="section-additional"
            className="my-10 pt-8 border-t border-[#E5EAF1]"
          >
            <MarkdownArticleRenderer
              content={blog.additional_content}
              keyPrefix="add"
            />
          </section>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Draft Preview Banner */}
      {isPreview && blog.status !== "PUBLISHED" && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            Admin Preview Mode — This article is currently{" "}
            <span className="underline">{blog.status}</span> and is not publicly
            visible or indexed.
          </span>
        </div>
      )}


      <header className="relative w-full bg-[#082B50] overflow-hidden">
        {heroGallery.length >= 2 ? (
          <div className="relative w-full h-[360px] sm:h-[430px] lg:h-[480px] grid grid-cols-1 md:grid-cols-3 gap-1">
            {heroGallery.slice(0, 3).map((img, idx) => (
              <div
                key={idx}
                className={`relative h-full w-full overflow-hidden ${
                  idx > 0 ? "hidden md:block" : ""
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.alt || blog.image_alt || blog.title}
                  fill
                  priority={idx === 0}
                  unoptimized
                  className="object-cover object-center"
                />
              </div>
            ))}
          </div>
        ) : heroGallery.length === 1 ? (
          <div className="relative w-full h-[360px] sm:h-[430px] lg:h-[480px]">
            <Image
              src={heroGallery[0].url}
              alt={heroGallery[0].alt || blog.image_alt || blog.title}
              fill
              priority
              unoptimized
              className="object-cover object-center"
            />
          </div>
        ) : (
          <div className="w-full h-[260px] sm:h-[300px] bg-[#082B50]" />
        )}

        <div className="absolute inset-0 z-10 flex items-center justify-center px-4 sm:px-6">
          <div className="max-w-4xl mx-auto w-full text-center flex flex-col items-center drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
            <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
              {blog.category && (
                <span className="inline-block px-3 py-1 rounded-full bg-[#F15A24] text-white text-xs font-bold uppercase tracking-wider shadow-xs">
                  {blog.category}
                </span>
              )}
              {(blog.tags || []).slice(0, 3).map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-block px-2.5 py-1 rounded-full bg-white/15 text-white/90 text-[11px] font-medium backdrop-blur-xs"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-[1.18] tracking-tight">
              {blog.title}
            </h1>

            {blog.subtitle && (
              <p className="text-sm sm:text-base text-slate-100 mt-2.5 max-w-3xl mx-auto leading-relaxed">
                {blog.subtitle}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-100">
              <div className="flex items-center gap-2">
                {blog.author_image ? (
                  <div className="relative w-7 h-7 rounded-full overflow-hidden border border-white/40">
                    <Image
                      src={blog.author_image}
                      alt={blog.author_name || "Author"}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-[#F15A24] text-white flex items-center justify-center text-xs font-bold">
                    {(blog.author_name || "T").charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="font-semibold text-white">
                  {blog.author_name || "TourTripHolidays Editorial"}
                </span>
              </div>

              {formattedDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#F15A24]" />
                  <span>{formattedDate}</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#F15A24]" />
                <span>{readMinutes} min read</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumbs */}
      <Breadcrumbs items={breadcrumbItems} includeSchema={false} />

      {/* Main Editorial Article Body */}
      <main className="flex-1 bg-white">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {/* Lead Excerpt */}
          {blog.excerpt && (
            <p className="text-base sm:text-lg text-[#082B50] font-medium leading-relaxed border-l-4 border-[#F15A24] bg-[#F5F8FC] px-5 py-4 rounded-r-2xl mb-7">
              {blog.excerpt}
            </p>
          )}

          {/* Key Highlights Callout */}
          {Array.isArray(blog.highlights) && blog.highlights.length > 0 && (
            <div className="mb-8 rounded-2xl border border-[#DCEAF3] bg-[#EAF6FC]/60 p-5 sm:p-6">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#082B50] mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F15A24]" />
                <span>Key Highlights</span>
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {blog.highlights.filter(Boolean).map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-[#172B4D] leading-snug"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#F15A24] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Auto-generated Collapsible Table of Contents */}
          {showToc && (
            <aside
              aria-label="Table of Contents"
              className="mb-9 rounded-2xl border border-[#DCEAF3] bg-[#F8FAFC] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setTocOpen((prev) => !prev)}
                className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-[#EAF6FC]/70 hover:bg-[#EAF6FC] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 text-sm font-extrabold text-[#082B50]">
                  <ListTree className="w-4 h-4 text-[#F15A24]" />
                  <span>Table of Contents</span>
                  <span className="text-xs font-semibold text-slate-500">
                    ({visibleHeadings.length})
                  </span>
                </span>
                {tocOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#082B50]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#082B50]" />
                )}
              </button>

              {tocOpen && (
                <nav className="p-4 sm:p-5">
                  <ol className="space-y-1.5">
                    {visibleHeadings.map((h) => {
                      const isActive = activeHeadingId === h.id;
                      return (
                        <li
                          key={h.id}
                          className={h.level === 3 ? "pl-5" : ""}
                        >
                          <button
                            type="button"
                            onClick={() => handleTocClick(h.id)}
                            className={`text-left text-sm transition-colors cursor-pointer py-0.5 ${
                              isActive
                                ? "text-[#F15A24] font-bold"
                                : "text-[#082B50] hover:text-[#F15A24] font-medium"
                            }`}
                          >
                            {h.text}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              )}
            </aside>
          )}

          {/* Ordered Dynamic Sections */}
          {sectionOrder.map((sec) => renderSection(sec))}
        </article>
      </main>

      {/* Internal Linking Hub */}
      <RelatedPages
        heading="Recommended Tour Packages for This Destination"
        subheading="Turn travel inspiration into a personalized itinerary with our curated packages."
        links={relatedLinks}
      />

      {/* Contextual Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        defaultDestination={blog.category || blog.title}
        packageInfo={{
          tourName: blog.title,
          destinationName: blog.category || undefined,
          sourcePage: `/blog/${blog.slug}`,
          sourceCta: "blog_article_cta",
        }}
      />
    </div>
  );
}
