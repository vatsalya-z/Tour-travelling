-- ==============================================================================
-- Migration: 009_blog_editorial_upgrade.sql
-- TourTripHolidays – Editorial Blog Detail & Admin Management Upgrade
-- ==============================================================================

ALTER TABLE public.blogs
  ADD COLUMN IF NOT EXISTS subtitle TEXT,
  ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS author_image TEXT,
  ADD COLUMN IF NOT EXISTS read_time INTEGER,
  ADD COLUMN IF NOT EXISTS hero_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS content_blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS toc_settings JSONB NOT NULL DEFAULT '{"enabled": true, "hidden_ids": []}'::jsonb,
  ADD COLUMN IF NOT EXISTS cta_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS related_blog_ids UUID[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS location_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS section_order JSONB NOT NULL DEFAULT '["content","cta","related_blogs","faqs","location","additional"]'::jsonb,
  ADD COLUMN IF NOT EXISTS additional_content TEXT,
  ADD COLUMN IF NOT EXISTS secondary_keywords TEXT,
  ADD COLUMN IF NOT EXISTS canonical_url TEXT,
  ADD COLUMN IF NOT EXISTS og_title TEXT,
  ADD COLUMN IF NOT EXISTS og_description TEXT,
  ADD COLUMN IF NOT EXISTS og_image TEXT,
  ADD COLUMN IF NOT EXISTS no_index BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_blogs_tags ON public.blogs USING gin (tags);
CREATE INDEX IF NOT EXISTS idx_blogs_related_ids ON public.blogs USING gin (related_blog_ids);
