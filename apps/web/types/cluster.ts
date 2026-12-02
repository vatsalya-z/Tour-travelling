import { Tour } from "./tour";

export type SeoClusterType = "state" | "origin_city" | "destination_city";
export type SeoClusterStatus = "published" | "draft";

export interface ClusterFaqItem {
  question: string;
  answer: string;
}

export interface ClusterTravelInfo {
  best_time?: string;
  suggested_duration?: string;
  places_covered?: string[];
  pickup_points?: string[];
  tips?: string[];
  highlights?: string[];
  how_to_reach?: string;
}

export interface SeoClusterRecord {
  id: string;
  destination_slug: string;
  destination_name: string;
  cluster_type: SeoClusterType;
  cluster_slug: string;
  state_name: string;
  city_name?: string | null;
  title: string;
  intro?: string | null;
  travel_info?: ClusterTravelInfo;
  faqs?: ClusterFaqItem[];
  hero_image?: string | null;
  thumbnail_image?: string | null;
  tour_ids?: string[];
  seo_title?: string | null;
  seo_description?: string | null;
  status: SeoClusterStatus;
  created_at?: string;
  updated_at?: string;
}

export interface ResolvedSeoCluster {
  id: string;
  destinationSlug: string;
  destinationName: string;
  clusterType: SeoClusterType;
  clusterSlug: string;
  urlPath: string; // e.g. /kashmir-tour-packages/from-jammu
  stateName: string;
  cityName: string | null;
  title: string;
  intro: string;
  travelInfo: ClusterTravelInfo;
  faqs: ClusterFaqItem[];
  heroImage: string | null;
  thumbnailImage: string | null;
  seoTitle: string;
  seoDescription: string;
  status: SeoClusterStatus;
  tours: Tour[];
  isAdminManaged: boolean;
}

export interface DestinationClusterGroup {
  destinationSlug: string;
  destinationName: string;
  stateName: string;
  stateCluster: ResolvedSeoCluster | null;
  originCityClusters: ResolvedSeoCluster[];
  destinationCityClusters: ResolvedSeoCluster[];
  totalPublishedTours: number;
}
