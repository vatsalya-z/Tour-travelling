export type DestinationStatus = "published" | "draft";

export interface DestinationAttraction {
  name: string;
  description: string;
}

export interface DestinationGalleryItem {
  url: string;
  alt?: string;
  caption?: string;
}

export interface DestinationQuickInfoItem {
  label: string;
  value: string;
}

export interface DestinationFAQItem {
  question: string;
  answer: string;
  order?: number;
  active?: boolean;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  state: string;
  short_description?: string | null;
  location_label?: string | null;
  description: string | null;
  cover_image: string | null;
  cover_image_alt?: string | null;
  gallery_images: Array<string | DestinationGalleryItem>;
  best_time_to_visit: string | null;
  ideal_duration?: string | null;
  attractions: string[] | DestinationAttraction[];
  highlights?: string[];
  quick_info?: DestinationQuickInfoItem[];
  featured_tour_ids?: string[];
  nearby_destination_ids?: string[];
  faqs?: DestinationFAQItem[];
  map_enabled?: boolean;
  map_heading?: string | null;
  map_address?: string | null;
  map_embed_url?: string | null;
  map_directions_url?: string | null;
  seo_content?: string | null;
  meta_title: string | null;
  meta_description: string | null;
  focus_keyword?: string | null;
  secondary_keywords?: string | null;
  canonical_url?: string | null;
  og_image?: string | null;
  no_index?: boolean;
  status: DestinationStatus;
  created_at: string;
  updated_at: string;
}
