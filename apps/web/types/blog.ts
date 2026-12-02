export type BlogStatus = "DRAFT" | "PUBLISHED" | "UNPUBLISHED";

export interface BlogImageItem {
  url: string;
  alt?: string;
  caption?: string;
}

export interface BlogFaqItem {
  question: string;
  answer: string;
  order?: number;
  active?: boolean;
}

export interface BlogCtaConfig {
  enabled?: boolean;
  heading?: string;
  description?: string;
  primary_text?: string;
  primary_url?: string;
  secondary_text?: string;
  secondary_url?: string;
  background_image?: string;
}

export interface BlogLocationConfig {
  enabled?: boolean;
  heading?: string;
  name?: string;
  description?: string;
  map_embed_url?: string;
  latitude?: string;
  longitude?: string;
}

export interface BlogTocSettings {
  enabled?: boolean;
  hidden_ids?: string[];
}

export interface BlogContentBlock {
  id: string;
  type:
    | "heading2"
    | "heading3"
    | "paragraph"
    | "list"
    | "ordered_list"
    | "image"
    | "gallery"
    | "quote"
    | "callout"
    | "table"
    | "video"
    | "cta";
  text?: string;
  items?: string[];
  url?: string;
  alt?: string;
  caption?: string;
  images?: BlogImageItem[];
  headers?: string[];
  rows?: string[][];
  cta?: BlogCtaConfig;
}

export type BlogSectionKey =
  | "content"
  | "cta"
  | "related_blogs"
  | "faqs"
  | "location"
  | "additional";

export interface Blog {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  hero_images?: BlogImageItem[];
  gallery_images?: BlogImageItem[];
  highlights?: string[];
  content_blocks?: BlogContentBlock[];
  toc_settings?: BlogTocSettings;
  cta_config?: BlogCtaConfig;
  related_blog_ids?: string[];
  faqs?: BlogFaqItem[];
  location_config?: BlogLocationConfig;
  section_order?: BlogSectionKey[];
  additional_content?: string | null;
  category: string | null;
  tags?: string[];
  author_name: string | null;
  author_image?: string | null;
  read_time?: number | null;
  seo_title: string | null;
  seo_description: string | null;
  focus_keyword: string | null;
  secondary_keywords?: string | null;
  canonical_url?: string | null;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
  no_index?: boolean;
  image_alt: string | null;
  status: BlogStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateBlogInput extends Partial<Omit<Blog, "id" | "created_at" | "updated_at">> {
  title: string;
  content: string;
}

export interface UpdateBlogInput extends Partial<CreateBlogInput> {}
