"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Send,
  Upload,
  Image as ImageIcon,
  Sparkles,
  Globe,
  User,
  FileText,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  X,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ListTree,
  Megaphone,
  BookOpen,
  HelpCircle,
  MapPin,
  ExternalLink,
  Search,
  Eye,
  EyeOff,
} from "lucide-react";
import BlogEditor from "./BlogEditor";
import { slugify } from "@/lib/utils";
import {
  Blog,
  BlogContentBlock,
  BlogCtaConfig,
  BlogFaqItem,
  BlogImageItem,
  BlogLocationConfig,
  BlogSectionKey,
  BlogStatus,
} from "@/types/blog";
import {
  calculateBlogReadTime,
  extractBlogHeadings,
  isValidMapEmbedUrl,
} from "@/lib/blog-toc";

interface BlogFormProps {
  initialData?: Blog;
  isEditing?: boolean;
}

type BlogTab =
  | "basic"
  | "content"
  | "images"
  | "toc"
  | "cta"
  | "related"
  | "faqs"
  | "location"
  | "seo";

const CATEGORIES = [
  "Travel Guide",
  "Himalayan Escapes",
  "Heritage & Culture",
  "Beach & Coastal",
  "Wildlife & Nature",
  "Spiritual Journeys",
  "Adventure & Trekking",
  "Food & Festivals",
  "Travel Tips & Itineraries",
];

const DEFAULT_SECTION_ORDER: BlogSectionKey[] = [
  "content",
  "cta",
  "related_blogs",
  "faqs",
  "location",
  "additional",
];

const SECTION_LABELS: Record<BlogSectionKey, string> = {
  content: "Main Article Content & Blocks",
  cta: "In-Article CTA Banner",
  related_blogs: "Related Blogs Grid",
  faqs: "Frequently Asked Questions",
  location: "Location & Map Section",
  additional: "Additional Article Content",
};

export default function BlogForm({ initialData, isEditing = false }: BlogFormProps) {
  const router = useRouter();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const [activeTab, setActiveTab] = useState<BlogTab>("basic");

  // TAB 1: Basic Information
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [slugModified, setSlugModified] = useState(Boolean(initialData?.slug));
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || "");
  const [category, setCategory] = useState(initialData?.category || "Travel Guide");
  const [tagsText, setTagsText] = useState((initialData?.tags || []).join(", "));
  const [authorName, setAuthorName] = useState(
    initialData?.author_name || "TourTripHolidays Editorial"
  );
  const [authorImage, setAuthorImage] = useState(initialData?.author_image || "");
  const [publishedAt, setPublishedAt] = useState(
    initialData?.published_at ? initialData.published_at.slice(0, 10) : ""
  );
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || "");
  const [highlightsText, setHighlightsText] = useState(
    (initialData?.highlights || []).join("\n")
  );
  const [status, setStatus] = useState<BlogStatus>(initialData?.status || "DRAFT");

  // TAB 2: Article Content & Structured Blocks
  const [content, setContent] = useState(initialData?.content || "");
  const [contentBlocks, setContentBlocks] = useState<BlogContentBlock[]>(
    Array.isArray(initialData?.content_blocks) ? initialData.content_blocks : []
  );
  const [additionalContent, setAdditionalContent] = useState(
    initialData?.additional_content || ""
  );

  // TAB 3: Images & Gallery
  const [featuredImage, setFeaturedImage] = useState(initialData?.featured_image || "");
  const [imageAlt, setImageAlt] = useState(initialData?.image_alt || "");
  const [heroImages, setHeroImages] = useState<BlogImageItem[]>(
    Array.isArray(initialData?.hero_images) ? initialData.hero_images : []
  );
  const [galleryImages, setGalleryImages] = useState<BlogImageItem[]>(
    Array.isArray(initialData?.gallery_images) ? initialData.gallery_images : []
  );

  // TAB 4: Table of Contents
  const [tocEnabled, setTocEnabled] = useState(
    initialData?.toc_settings?.enabled !== false
  );
  const [hiddenTocIds, setHiddenTocIds] = useState<string[]>(
    Array.isArray(initialData?.toc_settings?.hidden_ids)
      ? initialData.toc_settings.hidden_ids
      : []
  );

  // TAB 5: CTA Management
  const [ctaConfig, setCtaConfig] = useState<BlogCtaConfig>({
    enabled: initialData?.cta_config?.enabled ?? false,
    heading: initialData?.cta_config?.heading || "",
    description: initialData?.cta_config?.description || "",
    primary_text: initialData?.cta_config?.primary_text || "Explore Packages",
    primary_url: initialData?.cta_config?.primary_url || "/packages",
    secondary_text: initialData?.cta_config?.secondary_text || "Enquire Now",
    secondary_url: initialData?.cta_config?.secondary_url || "#enquire",
    background_image: initialData?.cta_config?.background_image || "",
  });

  // TAB 6: Related Blogs
  const [allPublishedBlogs, setAllPublishedBlogs] = useState<Blog[]>([]);
  const [relatedSearch, setRelatedSearch] = useState("");
  const [relatedBlogIds, setRelatedBlogIds] = useState<string[]>(
    Array.isArray(initialData?.related_blog_ids) ? initialData.related_blog_ids : []
  );

  // TAB 7: FAQ Management
  const [faqs, setFaqs] = useState<BlogFaqItem[]>(
    Array.isArray(initialData?.faqs) ? initialData.faqs : []
  );

  // TAB 8: Location & Map
  const [locationConfig, setLocationConfig] = useState<BlogLocationConfig>({
    enabled: initialData?.location_config?.enabled ?? false,
    heading: initialData?.location_config?.heading || "Destination Location & Map",
    name: initialData?.location_config?.name || "",
    description: initialData?.location_config?.description || "",
    map_embed_url: initialData?.location_config?.map_embed_url || "",
    latitude: initialData?.location_config?.latitude || "",
    longitude: initialData?.location_config?.longitude || "",
  });

  // TAB 9: SEO & Section Order
  const [seoTitle, setSeoTitle] = useState(initialData?.seo_title || "");
  const [seoDescription, setSeoDescription] = useState(initialData?.seo_description || "");
  const [focusKeyword, setFocusKeyword] = useState(initialData?.focus_keyword || "");
  const [secondaryKeywords, setSecondaryKeywords] = useState(
    initialData?.secondary_keywords || ""
  );
  const [canonicalUrl, setCanonicalUrl] = useState(initialData?.canonical_url || "");
  const [ogTitle, setOgTitle] = useState(initialData?.og_title || "");
  const [ogDescription, setOgDescription] = useState(initialData?.og_description || "");
  const [ogImage, setOgImage] = useState(initialData?.og_image || "");
  const [noIndex, setNoIndex] = useState(Boolean(initialData?.no_index));
  const [sectionOrder, setSectionOrder] = useState<BlogSectionKey[]>(
    Array.isArray(initialData?.section_order) && initialData.section_order.length > 0
      ? initialData.section_order
      : DEFAULT_SECTION_ORDER
  );

  // Upload & Submit states
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadPublishedBlogs() {
      try {
        const res = await fetch("/api/admin/blogs?status=PUBLISHED&limit=100");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setAllPublishedBlogs(
            json.data.filter((b: Blog) => b.id !== initialData?.id)
          );
        }
      } catch {
        // ignore
      }
    }
    loadPublishedBlogs();
  }, [initialData?.id]);

  // Auto-calculated reading time & TOC headings
  const computedReadTime = useMemo(
    () =>
      calculateBlogReadTime({
        subtitle,
        excerpt,
        content,
        content_blocks: contentBlocks,
        additional_content: additionalContent,
      }),
    [subtitle, excerpt, content, contentBlocks, additionalContent]
  );

  const extractedHeadings = useMemo(
    () => extractBlogHeadings(content, contentBlocks),
    [content, contentBlocks]
  );

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!slugModified && !isEditing) setSlug(slugify(newTitle));
    if (!seoTitle) setSeoTitle(newTitle);
    if (!ogTitle) setOgTitle(newTitle);
  };

  // Shared validated Supabase Storage upload helper
  const uploadBlogImageFile = async (
    file: File,
    key: string,
    onSuccess: (url: string) => void
  ) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Please upload a valid image file (JPEG, PNG, WEBP, AVIF).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("Image size exceeds 10MB limit.");
      return;
    }
    setUploadingKey(key);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "blogs");
      formData.append("bucket", "blog-images");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = await res.json();
      if (res.ok && json.success && json.url) {
        onSuccess(json.url);
      } else {
        throw new Error(json.error || "Failed to upload image");
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingKey(null);
    }
  };

  // Generic array reorder helper
  function moveItem<T>(arr: T[], idx: number, dir: -1 | 1): T[] {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    return copy;
  }

  // Structured block helpers
  const addBlock = (type: BlogContentBlock["type"]) => {
    const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const base: BlogContentBlock = { id, type };
    if (type === "list" || type === "ordered_list") base.items = [""];
    if (type === "table") {
      base.headers = ["Column 1", "Column 2"];
      base.rows = [["Value 1", "Value 2"]];
    }
    if (type === "gallery") base.images = [];
    if (type === "cta") {
      base.cta = {
        enabled: true,
        heading: "Planning Your Trip?",
        description: "Customize your itinerary with verified stays and private transfers.",
        primary_text: "Explore Packages",
        primary_url: "/packages",
        secondary_text: "Enquire Now",
        secondary_url: "#enquire",
      };
    }
    setContentBlocks((prev) => [...prev, base]);
  };

  const updateBlock = (idx: number, patch: Partial<BlogContentBlock>) => {
    setContentBlocks((prev) =>
      prev.map((b, i) => (i === idx ? { ...b, ...patch } : b))
    );
  };

  const handleSubmit = async (targetStatus: BlogStatus) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!title.trim()) {
      setErrorMsg("Blog title is required.");
      return;
    }

    if (
      locationConfig.enabled &&
      locationConfig.map_embed_url &&
      !isValidMapEmbedUrl(locationConfig.map_embed_url)
    ) {
      setErrorMsg(
        "Google Maps Embed URL must start with https://www.google.com/maps/embed, https://maps.google.com/maps, or https://www.openstreetmap.org/export/embed.html."
      );
      setActiveTab("location");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || slugify(title.trim()),
        subtitle: subtitle.trim() || null,
        category: category.trim(),
        tags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        author_name: authorName.trim() || "TourTripHolidays Editorial",
        author_image: authorImage.trim() || null,
        published_at: publishedAt ? new Date(publishedAt).toISOString() : undefined,
        read_time: computedReadTime,
        excerpt: excerpt.trim() || null,
        highlights: highlightsText
          .split("\n")
          .map((h) => h.trim())
          .filter(Boolean),
        featured_image: featuredImage.trim() || null,
        image_alt: imageAlt.trim() || title.trim(),
        hero_images: heroImages.filter((h) => h.url.trim()),
        gallery_images: galleryImages.filter((g) => g.url.trim()),
        content: content.trim() || title.trim(),
        content_blocks: contentBlocks,
        additional_content: additionalContent.trim() || null,
        toc_settings: { enabled: tocEnabled, hidden_ids: hiddenTocIds },
        cta_config: ctaConfig,
        related_blog_ids: relatedBlogIds,
        faqs: faqs
          .filter((f) => f.question.trim() && f.answer.trim())
          .map((f, idx) => ({ ...f, order: idx + 1, active: f.active !== false })),
        location_config: locationConfig,
        section_order: sectionOrder,
        seo_title: seoTitle.trim() || title.trim(),
        seo_description: seoDescription.trim() || excerpt.trim() || null,
        focus_keyword: focusKeyword.trim() || null,
        secondary_keywords: secondaryKeywords.trim() || null,
        canonical_url: canonicalUrl.trim() || null,
        og_title: ogTitle.trim() || seoTitle.trim() || title.trim(),
        og_description:
          ogDescription.trim() || seoDescription.trim() || excerpt.trim() || null,
        og_image: ogImage.trim() || featuredImage.trim() || null,
        no_index: noIndex,
        status: targetStatus,
      };

      const url = isEditing ? `/api/admin/blogs/${initialData?.id}` : "/api/admin/blogs";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Failed to save blog");

      setStatus(targetStatus);
      setSuccessMsg(
        targetStatus === "PUBLISHED"
          ? "Article published successfully! Redirecting to Blog Management..."
          : "Draft saved successfully! Redirecting..."
      );
      setTimeout(() => router.push("/admin/blogs"), 700);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "An error occurred while saving.");
    } finally {
      setSubmitting(false);
    }
  };

  const tabs: { id: BlogTab; label: string; icon: React.ElementType }[] = [
    { id: "basic", label: "1. Basic Info", icon: FileText },
    { id: "content", label: "2. Article Content", icon: Sparkles },
    { id: "images", label: "3. Images & Gallery", icon: ImageIcon },
    { id: "toc", label: "4. Table of Contents", icon: ListTree },
    { id: "cta", label: "5. CTA", icon: Megaphone },
    { id: "related", label: "6. Related Blogs", icon: BookOpen },
    { id: "faqs", label: "7. FAQs", icon: HelpCircle },
    { id: "location", label: "8. Location & Map", icon: MapPin },
    { id: "seo", label: "9. SEO & Order", icon: Globe },
  ];

  const previewUrl = `${siteUrl}/blog/${slug || initialData?.slug || "preview"}?preview=true`;

  const filteredRelatedCandidates = allPublishedBlogs.filter((b) =>
    b.title.toLowerCase().includes(relatedSearch.toLowerCase().trim())
  );

  const selectedRelatedBlogs = relatedBlogIds
    .map((id) => allPublishedBlogs.find((b) => b.id === id))
    .filter((b): b is Blog => Boolean(b));

  return (
    <div className="space-y-6 max-w-6xl mx-auto font-sans pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5EAF1] pb-4">
        <div>
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#082B50] font-medium mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Blog Management</span>
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-bold text-[#082B50]">
              {isEditing ? `Edit Article: ${initialData?.title}` : "Create New Blog Article"}
            </h1>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50]">
              {computedReadTime} min read
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isEditing && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#E5EAF1] hover:bg-[#F5F8FC] text-xs font-bold text-[#082B50]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Blog</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => handleSubmit("DRAFT")}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-[#E5EAF1] hover:bg-[#F5F8FC] text-xs font-bold text-[#172B4D] cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5 text-[#64748B]" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            onClick={() => handleSubmit("PUBLISHED")}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#F04B16] hover:bg-[#d94012] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>
              {isEditing && status === "PUBLISHED" ? "Update Live Article" : "Publish Article"}
            </span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-[#FEECEC] border border-[#F8B4B4] rounded-xl flex items-start gap-2.5 text-xs text-[#DC4444]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-4 bg-[#E8F8F0] border border-[#C6F0DC] rounded-xl flex items-start gap-2.5 text-xs text-[#16A36A]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 9-Tab Navigation */}
      <div className="bg-white rounded-2xl border border-[#E5EAF1] p-2 shadow-xs overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#082B50] text-white shadow-xs"
                    : "text-slate-600 hover:bg-[#F5F8FC] hover:text-[#082B50]"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? "text-[#F04B16]" : ""}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Basic Information */}
      {activeTab === "basic" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#082B50] border-b border-slate-100 pb-2">
              Basic Blog Information
            </h2>

            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Blog Title <span className="text-[#DC4444]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. 10 Best Places & Hotels in Sonamarg, Kashmir"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                URL Slug (/blog/[slug])
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setSlugModified(true);
                }}
                className="w-full px-3 py-2 text-xs font-mono bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Short Subtitle (Hero)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Optional editorial subtitle displayed under the hero heading..."
                className="w-full px-3.5 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Short Excerpt / Introduction Summary
              </label>
              <textarea
                rows={3}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Key Information / Highlights (one per line, shown in intro callout)
              </label>
              <textarea
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder={"Best Season: December to February for snow\nIdeal Duration: 4 to 6 days"}
                className="w-full px-3.5 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl p-5 border border-[#E5EAF1] shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-[#082B50] uppercase tracking-wider border-b border-slate-100 pb-2">
                Taxonomy, Author &amp; Status
              </h3>

              <div>
                <label className="block text-xs font-bold text-[#172B4D] mb-1">Status</label>
                <div className="grid grid-cols-3 gap-1.5 bg-[#F5F8FC] p-1 rounded-xl border border-[#E5EAF1] text-xs font-semibold">
                  {(["DRAFT", "PUBLISHED", "UNPUBLISHED"] as BlogStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`py-1.5 rounded-lg cursor-pointer ${
                        status === st
                          ? st === "PUBLISHED"
                            ? "bg-[#16A36A] text-white"
                            : "bg-[#082B50] text-white"
                          : "text-slate-600"
                      }`}
                    >
                      {st === "UNPUBLISHED" ? "Hidden" : st[0] + st.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172B4D] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172B4D] mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="kashmir, sonamarg, winter, family"
                  className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172B4D] mb-1">Author Name</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#172B4D] mb-1">
                  Author Avatar URL (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={authorImage}
                    onChange={(e) => setAuthorImage(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                  />
                  <label className="px-3 py-2 rounded-lg bg-[#082B50] text-white text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadBlogImageFile(f, "author", setAuthorImage);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Published Date
                  </label>
                  <input
                    type="date"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Auto Read Time
                  </label>
                  <div className="px-3 py-2 text-xs font-bold bg-[#EAF6FC] text-[#082B50] rounded-lg">
                    {computedReadTime} min
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Article Content & Structured Blocks */}
      {activeTab === "content" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-[#082B50]">
                Main Article Content (Markdown + Rich Elements)
              </h2>
              <span className="text-[11px] text-slate-400">
                H2 (##) &amp; H3 (###) headings automatically populate the Table of Contents
              </span>
            </div>
            <BlogEditor value={content} onChange={setContent} />
          </div>

          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-[#082B50]">
                  Structured Content Blocks (Optional)
                </h2>
                <p className="text-xs text-slate-500">
                  Add reorderable galleries, tables, callout boxes, quotes, videos, or inline CTAs.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["heading2", "H2"],
                    ["heading3", "H3"],
                    ["paragraph", "Paragraph"],
                    ["list", "Bullets"],
                    ["ordered_list", "Numbered"],
                    ["image", "Image"],
                    ["gallery", "Gallery"],
                    ["quote", "Quote"],
                    ["callout", "Callout"],
                    ["table", "Table"],
                    ["video", "Video"],
                    ["cta", "Inline CTA"],
                  ] as [BlogContentBlock["type"], string][]
                ).map(([type, label]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => addBlock(type)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF6FC] hover:bg-[#082B50] text-[#082B50] hover:text-white text-[11px] font-bold cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {contentBlocks.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">
                No extra structured blocks added. Use the buttons above to insert blocks if needed.
              </p>
            ) : (
              <div className="space-y-4">
                {contentBlocks.map((block, idx) => (
                  <div
                    key={block.id}
                    className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#082B50]">
                        {idx + 1}. {block.type.replace("_", " ")}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setContentBlocks((p) => moveItem(p, idx, -1))}
                          className="p-1 rounded hover:bg-white text-slate-600 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setContentBlocks((p) => moveItem(p, idx, 1))}
                          className="p-1 rounded hover:bg-white text-slate-600 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setContentBlocks((p) => p.filter((_, i) => i !== idx))
                          }
                          className="p-1 rounded hover:bg-[#FEECEC] text-[#DC4444] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {(block.type === "heading2" ||
                      block.type === "heading3" ||
                      block.type === "paragraph" ||
                      block.type === "quote" ||
                      block.type === "callout") && (
                      <textarea
                        rows={block.type.startsWith("heading") ? 1 : 3}
                        value={block.text || ""}
                        onChange={(e) => updateBlock(idx, { text: e.target.value })}
                        placeholder={`Enter ${block.type} text...`}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                      />
                    )}

                    {(block.type === "list" || block.type === "ordered_list") && (
                      <textarea
                        rows={4}
                        value={(block.items || []).join("\n")}
                        onChange={(e) =>
                          updateBlock(idx, { items: e.target.value.split("\n") })
                        }
                        placeholder="One list item per line..."
                        className="w-full px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                      />
                    )}

                    {(block.type === "image" || block.type === "video") && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          type="text"
                          value={block.url || ""}
                          onChange={(e) => updateBlock(idx, { url: e.target.value })}
                          placeholder={
                            block.type === "video" ? "https://www.youtube.com/watch?v=..." : "Image URL"
                          }
                          className="px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                        />
                        <input
                          type="text"
                          value={block.alt || ""}
                          onChange={(e) => updateBlock(idx, { alt: e.target.value })}
                          placeholder="Alt text"
                          className="px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                        />
                        <input
                          type="text"
                          value={block.caption || ""}
                          onChange={(e) => updateBlock(idx, { caption: e.target.value })}
                          placeholder="Caption (optional)"
                          className="px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                        />
                      </div>
                    )}

                    {block.type === "table" && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={(block.headers || []).join(" | ")}
                          onChange={(e) =>
                            updateBlock(idx, {
                              headers: e.target.value.split("|").map((s) => s.trim()),
                            })
                          }
                          placeholder="Headers separated by | (e.g. Month | Weather | Crowd)"
                          className="w-full px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                        />
                        <textarea
                          rows={3}
                          value={(block.rows || []).map((r) => r.join(" | ")).join("\n")}
                          onChange={(e) =>
                            updateBlock(idx, {
                              rows: e.target.value
                                .split("\n")
                                .filter((l) => l.trim())
                                .map((l) => l.split("|").map((s) => s.trim())),
                            })
                          }
                          placeholder="One row per line, cells separated by |"
                          className="w-full px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                        />
                      </div>
                    )}

                    {block.type === "gallery" && (
                      <div className="space-y-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#082B50] text-white text-xs font-semibold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Gallery Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadBlogImageFile(f, `blk-gal-${idx}`, (url) =>
                                  updateBlock(idx, {
                                    images: [...(block.images || []), { url, alt: title }],
                                  })
                                );
                              }
                            }}
                          />
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(block.images || []).map((img, gIdx) => (
                            <div key={gIdx} className="relative aspect-video rounded-lg overflow-hidden border">
                              <Image src={img.url} alt={img.alt || "Gallery"} fill className="object-cover" />
                              <button
                                type="button"
                                onClick={() =>
                                  updateBlock(idx, {
                                    images: (block.images || []).filter((_, j) => j !== gIdx),
                                  })
                                }
                                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {block.type === "cta" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={block.cta?.heading || ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              cta: { ...block.cta, heading: e.target.value },
                            })
                          }
                          placeholder="CTA Heading"
                          className="px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                        />
                        <input
                          type="text"
                          value={block.cta?.primary_url || ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              cta: { ...block.cta, primary_url: e.target.value },
                            })
                          }
                          placeholder="Primary Button URL (/packages)"
                          className="px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Images & Gallery */}
      {activeTab === "images" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#082B50] border-b border-slate-100 pb-2">
              Featured Cover Image
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div>
                {featuredImage ? (
                  <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-slate-200">
                    <Image src={featuredImage} alt={imageAlt || "Cover"} fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => setFeaturedImage("")}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-[#DCEAF3] rounded-xl p-6 text-center bg-[#FAFCFF]">
                    <p className="text-xs font-bold text-[#082B50] mb-2">Upload Featured Image</p>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#082B50] text-white text-xs font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingKey === "featured" ? "Uploading..." : "Browse File"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadBlogImageFile(f, "featured", setFeaturedImage);
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Featured Image URL
                  </label>
                  <input
                    type="text"
                    value={featuredImage}
                    onChange={(e) => setFeaturedImage(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#172B4D] mb-1">
                    Featured Image Alt Text
                  </label>
                  <input
                    type="text"
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Hero Collage Images */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h2 className="text-sm font-bold text-[#082B50]">
                  Hero Collage Images (Optional — displays a 3-image collage if 2+ images added)
                </h2>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#082B50] text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingKey === "hero" ? "Uploading..." : "Add Hero Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      uploadBlogImageFile(f, "hero", (url) =>
                        setHeroImages((p) => [...p, { url, alt: title }])
                      );
                    }
                  }}
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {heroImages.map((img, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-2">
                  <div className="relative aspect-[16/9] rounded-lg overflow-hidden">
                    <Image src={img.url} alt={img.alt || "Hero"} fill className="object-cover" />
                    <button
                      type="button"
                      onClick={() => setHeroImages((p) => p.filter((_, i) => i !== idx))}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={img.alt || ""}
                    onChange={(e) =>
                      setHeroImages((p) =>
                        p.map((it, i) => (i === idx ? { ...it, alt: e.target.value } : it))
                      )
                    }
                    placeholder="Alt text"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Article Gallery Images */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-sm font-bold text-[#082B50]">Article Photo Gallery</h2>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#082B50] text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingKey === "gallery" ? "Uploading..." : "Add Gallery Photo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      uploadBlogImageFile(f, "gallery", (url) =>
                        setGalleryImages((p) => [...p, { url, alt: title, caption: "" }])
                      );
                    }
                  }}
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {galleryImages.map((img, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-2">
                  <div className="relative aspect-[16/10] rounded-lg overflow-hidden">
                    <Image src={img.url} alt={img.alt || "Gallery"} fill className="object-cover" />
                    <div className="absolute top-1.5 right-1.5 flex gap-1">
                      <button
                        type="button"
                        onClick={() => setGalleryImages((p) => moveItem(p, idx, -1))}
                        className="w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setGalleryImages((p) => p.filter((_, i) => i !== idx))}
                        className="w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={img.alt || ""}
                    onChange={(e) =>
                      setGalleryImages((p) =>
                        p.map((it, i) => (i === idx ? { ...it, alt: e.target.value } : it))
                      )
                    }
                    placeholder="Alt text"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                  />
                  <input
                    type="text"
                    value={img.caption || ""}
                    onChange={(e) =>
                      setGalleryImages((p) =>
                        p.map((it, i) => (i === idx ? { ...it, caption: e.target.value } : it))
                      )
                    }
                    placeholder="Caption (optional)"
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Table of Contents */}
      {activeTab === "toc" && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-[#082B50]">
                Auto-Generated Table of Contents
              </h2>
              <p className="text-xs text-slate-500">
                Automatically extracted from H2 and H3 headings in your article content. Toggle visibility per heading without re-entering anything.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#082B50] cursor-pointer">
              <input
                type="checkbox"
                checked={tocEnabled}
                onChange={(e) => setTocEnabled(e.target.checked)}
                className="accent-[#F04B16]"
              />
              <span>Show TOC on Article</span>
            </label>
          </div>

          {extractedHeadings.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4">
              No H2 (##) or H3 (###) headings detected yet in Article Content.
            </p>
          ) : (
            <div className="space-y-2">
              {extractedHeadings.map((h) => {
                const isHidden = hiddenTocIds.includes(h.id);
                return (
                  <div
                    key={h.id}
                    className={`flex items-center justify-between px-3.5 py-2 rounded-xl border text-xs ${
                      isHidden
                        ? "bg-slate-50 border-slate-200 text-slate-400"
                        : "bg-[#F8FAFC] border-[#E5EAF1] text-[#082B50]"
                    } ${h.level === 3 ? "ml-6" : ""}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border">
                        H{h.level}
                      </span>
                      <span className="font-semibold">{h.text}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setHiddenTocIds((prev) =>
                          prev.includes(h.id)
                            ? prev.filter((x) => x !== h.id)
                            : [...prev, h.id]
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-bold cursor-pointer"
                    >
                      {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-[#16A36A]" />}
                      <span>{isHidden ? "Hidden" : "Visible"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: CTA Management */}
      {activeTab === "cta" && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-[#082B50]">In-Article CTA Banner</h2>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#082B50] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(ctaConfig.enabled)}
                onChange={(e) => setCtaConfig({ ...ctaConfig, enabled: e.target.checked })}
                className="accent-[#F04B16]"
              />
              <span>Enable CTA Section</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#172B4D] mb-1">CTA Heading</label>
              <input
                type="text"
                value={ctaConfig.heading || ""}
                onChange={(e) => setCtaConfig({ ...ctaConfig, heading: e.target.value })}
                placeholder="Planning Your Kashmir Trip?"
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                CTA Description
              </label>
              <textarea
                rows={2}
                value={ctaConfig.description || ""}
                onChange={(e) => setCtaConfig({ ...ctaConfig, description: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Primary Button Text
              </label>
              <input
                type="text"
                value={ctaConfig.primary_text || ""}
                onChange={(e) => setCtaConfig({ ...ctaConfig, primary_text: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Primary Button URL
              </label>
              <input
                type="text"
                value={ctaConfig.primary_url || ""}
                onChange={(e) => setCtaConfig({ ...ctaConfig, primary_url: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Secondary Button Text
              </label>
              <input
                type="text"
                value={ctaConfig.secondary_text || ""}
                onChange={(e) => setCtaConfig({ ...ctaConfig, secondary_text: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Secondary Button URL (use #enquire to open Enquiry Modal)
              </label>
              <input
                type="text"
                value={ctaConfig.secondary_url || ""}
                onChange={(e) => setCtaConfig({ ...ctaConfig, secondary_url: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Optional Background Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={ctaConfig.background_image || ""}
                  onChange={(e) =>
                    setCtaConfig({ ...ctaConfig, background_image: e.target.value })
                  }
                  className="flex-1 px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                />
                <label className="px-3 py-2 rounded-lg bg-[#082B50] text-white text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        uploadBlogImageFile(f, "cta-bg", (url) =>
                          setCtaConfig((prev) => ({ ...prev, background_image: url }))
                        );
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: Related Blogs */}
      {activeTab === "related" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-5 border border-[#E5EAF1] shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-[#082B50]">
              Select Published Blogs
            </h2>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={relatedSearch}
                onChange={(e) => setRelatedSearch(e.target.value)}
                placeholder="Search published blogs by title..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div className="max-h-72 overflow-y-auto space-y-1.5">
              {filteredRelatedCandidates.map((b) => {
                const picked = relatedBlogIds.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() =>
                      setRelatedBlogIds((prev) =>
                        picked ? prev.filter((id) => id !== b.id) : [...prev, b.id]
                      )
                    }
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between cursor-pointer ${
                      picked
                        ? "bg-[#EAF6FC] border-[#082B50]/30 text-[#082B50] font-bold"
                        : "bg-white border-[#E5EAF1] text-slate-700 hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <span className="truncate pr-2">{b.title}</span>
                    <span className="text-[10px] shrink-0">
                      {picked ? "Selected" : "+ Add"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#E5EAF1] shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-[#082B50]">
              Selected Related Blogs Order ({selectedRelatedBlogs.length})
            </h2>
            <p className="text-xs text-slate-500">
              If left empty, related blogs are automatically matched by category and tags.
            </p>
            <div className="space-y-2">
              {selectedRelatedBlogs.map((b, idx) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] text-xs"
                >
                  <span className="font-semibold text-[#082B50] truncate pr-2">
                    {idx + 1}. {b.title}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setRelatedBlogIds((p) => moveItem(p, idx, -1))}
                      className="p-1 hover:bg-white rounded cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRelatedBlogIds((p) => moveItem(p, idx, 1))}
                      className="p-1 hover:bg-white rounded cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRelatedBlogIds((p) => p.filter((id) => id !== b.id))
                      }
                      className="p-1 hover:bg-[#FEECEC] text-[#DC4444] rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: FAQ Management */}
      {activeTab === "faqs" && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-[#082B50]">Article FAQs</h2>
            <button
              type="button"
              onClick={() =>
                setFaqs((p) => [
                  ...p,
                  { question: "", answer: "", order: p.length + 1, active: true },
                ])
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#082B50] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add FAQ</span>
            </button>
          </div>
          {faqs.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-6">
              No FAQs added yet. The FAQ section will remain hidden until active FAQs are added.
            </p>
          ) : (
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#082B50]">FAQ #{idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={faq.active !== false}
                          onChange={(e) =>
                            setFaqs((p) =>
                              p.map((f, i) =>
                                i === idx ? { ...f, active: e.target.checked } : f
                              )
                            )
                          }
                          className="accent-[#16A36A]"
                        />
                        <span>Active</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setFaqs((p) => moveItem(p, idx, -1))}
                        className="p-1 hover:bg-white rounded cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFaqs((p) => moveItem(p, idx, 1))}
                        className="p-1 hover:bg-white rounded cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFaqs((p) => p.filter((_, i) => i !== idx))}
                        className="p-1 hover:bg-[#FEECEC] text-[#DC4444] rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) =>
                      setFaqs((p) =>
                        p.map((f, i) =>
                          i === idx ? { ...f, question: e.target.value } : f
                        )
                      )
                    }
                    placeholder="Question"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setFaqs((p) =>
                        p.map((f, i) =>
                          i === idx ? { ...f, answer: e.target.value } : f
                        )
                      )
                    }
                    placeholder="Answer"
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-lg"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 8: Location & Map */}
      {activeTab === "location" && (
        <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-[#082B50]">Location &amp; Map Section</h2>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#082B50] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(locationConfig.enabled)}
                onChange={(e) =>
                  setLocationConfig({ ...locationConfig, enabled: e.target.checked })
                }
                className="accent-[#F04B16]"
              />
              <span>Enable Location Section</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Location Heading
              </label>
              <input
                type="text"
                value={locationConfig.heading || ""}
                onChange={(e) =>
                  setLocationConfig({ ...locationConfig, heading: e.target.value })
                }
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Location Name
              </label>
              <input
                type="text"
                value={locationConfig.name || ""}
                onChange={(e) =>
                  setLocationConfig({ ...locationConfig, name: e.target.value })
                }
                placeholder="e.g. Sonamarg, Jammu & Kashmir"
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Short Location Description
              </label>
              <textarea
                rows={2}
                value={locationConfig.description || ""}
                onChange={(e) =>
                  setLocationConfig({ ...locationConfig, description: e.target.value })
                }
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Google Maps Embed URL (https://www.google.com/maps/embed?pb=...)
              </label>
              <input
                type="url"
                value={locationConfig.map_embed_url || ""}
                onChange={(e) =>
                  setLocationConfig({ ...locationConfig, map_embed_url: e.target.value })
                }
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Latitude (optional)
              </label>
              <input
                type="text"
                value={locationConfig.latitude || ""}
                onChange={(e) =>
                  setLocationConfig({ ...locationConfig, latitude: e.target.value })
                }
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Longitude (optional)
              </label>
              <input
                type="text"
                value={locationConfig.longitude || ""}
                onChange={(e) =>
                  setLocationConfig({ ...locationConfig, longitude: e.target.value })
                }
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 9: SEO, Additional Content & Section Order */}
      {activeTab === "seo" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-[#E5EAF1] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#082B50] border-b border-slate-100 pb-2">
              SEO &amp; Open Graph Settings
            </h2>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">SEO Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Meta Description
              </label>
              <textarea
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#172B4D] mb-1">
                  Focus Keyword
                </label>
                <input
                  type="text"
                  value={focusKeyword}
                  onChange={(e) => setFocusKeyword(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#172B4D] mb-1">
                  Secondary Keywords
                </label>
                <input
                  type="text"
                  value={secondaryKeywords}
                  onChange={(e) => setSecondaryKeywords(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Canonical URL (optional override)
              </label>
              <input
                type="url"
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                placeholder={`https://tourtripholidays.com/blog/${slug || "..."}`}
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#172B4D] mb-1">OG Title</label>
                <input
                  type="text"
                  value={ogTitle}
                  onChange={(e) => setOgTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#172B4D] mb-1">
                  OG Social Image URL
                </label>
                <input
                  type="text"
                  value={ogImage}
                  onChange={(e) => setOgImage(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                OG Description
              </label>
              <textarea
                rows={2}
                value={ogDescription}
                onChange={(e) => setOgDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#082B50] cursor-pointer">
              <input
                type="checkbox"
                checked={noIndex}
                onChange={(e) => setNoIndex(e.target.checked)}
                className="accent-[#DC4444]"
              />
              <span>Set noindex (prevent search engine indexing)</span>
            </label>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-5 border border-[#E5EAF1] shadow-xs space-y-3">
              <h3 className="text-xs font-bold text-[#082B50] uppercase tracking-wider border-b border-slate-100 pb-2">
                Article Section Order
              </h3>
              <div className="space-y-2">
                {sectionOrder.map((key, idx) => (
                  <div
                    key={key}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] text-xs"
                  >
                    <span className="font-semibold text-[#082B50]">
                      {idx + 1}. {SECTION_LABELS[key] || key}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSectionOrder((p) => moveItem(p, idx, -1))}
                        className="p-1 hover:bg-white rounded cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSectionOrder((p) => moveItem(p, idx, 1))}
                        className="p-1 hover:bg-white rounded cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-[#E5EAF1] shadow-xs space-y-3">
              <h3 className="text-xs font-bold text-[#082B50] uppercase tracking-wider border-b border-slate-100 pb-2">
                Additional Content Section (Markdown)
              </h3>
              <textarea
                rows={6}
                value={additionalContent}
                onChange={(e) => setAdditionalContent(e.target.value)}
                placeholder="Optional additional travel notes or summary displayed after map/related sections..."
                className="w-full px-3 py-2 text-xs bg-[#F5F8FC] border border-[#E5EAF1] rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
