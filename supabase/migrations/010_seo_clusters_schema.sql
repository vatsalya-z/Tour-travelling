-- ============================================================================
-- Migration 010: SEO State & City Cluster Landing Pages Schema
-- Supports admin-managed overrides & custom approved origin/destination clusters
-- while preserving strict published-package validation.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.seo_clusters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  destination_slug TEXT NOT NULL,           -- e.g. 'kashmir', 'odisha', 'kerala'
  destination_name TEXT NOT NULL,           -- e.g. 'Jammu & Kashmir', 'Odisha', 'Kerala'
  cluster_type TEXT NOT NULL CHECK (cluster_type IN ('state', 'origin_city', 'destination_city')),
  cluster_slug TEXT NOT NULL,               -- e.g. 'from-state-jammu-and-kashmir', 'from-jammu', 'srinagar'
  state_name TEXT NOT NULL,
  city_name TEXT,                           -- NULL for 'state' clusters
  title TEXT NOT NULL,                      -- H1 title
  intro TEXT,
  travel_info JSONB DEFAULT '{}'::jsonb,    -- { best_time, suggested_duration, places_covered[], tips[], highlights[] }
  faqs JSONB DEFAULT '[]'::jsonb,           -- [{ question, answer }]
  hero_image TEXT,
  thumbnail_image TEXT,
  tour_ids UUID[] DEFAULT '{}'::uuid[],     -- explicitly linked published tour IDs (optional; falls back to auto-matched)
  seo_title TEXT,
  seo_description TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (destination_slug, cluster_slug)
);

CREATE INDEX IF NOT EXISTS idx_seo_clusters_dest_slug ON public.seo_clusters (destination_slug);
CREATE INDEX IF NOT EXISTS idx_seo_clusters_status ON public.seo_clusters (status);

ALTER TABLE public.seo_clusters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published seo clusters" ON public.seo_clusters;
CREATE POLICY "Public can read published seo clusters"
  ON public.seo_clusters
  FOR SELECT
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage seo clusters" ON public.seo_clusters;
CREATE POLICY "Admins can manage seo clusters"
  ON public.seo_clusters
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
