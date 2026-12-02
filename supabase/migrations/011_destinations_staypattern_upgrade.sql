-- ==============================================================================
-- Migration: 011_destinations_staypattern_upgrade.sql
-- TourTripHolidays – Add StayPattern-reference destination fields to public.destinations
-- Preserves all existing destination records, FAQs, tours, and RLS policies.
-- ==============================================================================

ALTER TABLE public.destinations
  ADD COLUMN IF NOT EXISTS short_description TEXT,
  ADD COLUMN IF NOT EXISTS location_label TEXT,
  ADD COLUMN IF NOT EXISTS cover_image_alt TEXT,
  ADD COLUMN IF NOT EXISTS ideal_duration TEXT,
  ADD COLUMN IF NOT EXISTS highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS quick_info JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS featured_tour_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS nearby_destination_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS faqs JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS map_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS map_heading TEXT,
  ADD COLUMN IF NOT EXISTS map_address TEXT,
  ADD COLUMN IF NOT EXISTS map_embed_url TEXT,
  ADD COLUMN IF NOT EXISTS map_directions_url TEXT,
  ADD COLUMN IF NOT EXISTS seo_content TEXT,
  ADD COLUMN IF NOT EXISTS focus_keyword TEXT,
  ADD COLUMN IF NOT EXISTS secondary_keywords TEXT,
  ADD COLUMN IF NOT EXISTS canonical_url TEXT,
  ADD COLUMN IF NOT EXISTS og_image TEXT,
  ADD COLUMN IF NOT EXISTS no_index BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_destinations_faqs ON public.destinations USING gin (faqs);
CREATE INDEX IF NOT EXISTS idx_destinations_nearby ON public.destinations USING gin (nearby_destination_ids);

NOTIFY pgrst, 'reload schema';
