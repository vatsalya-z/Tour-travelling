-- ============================================================================
-- Migration 008: Odisha Tour Packages Enhancements & Schema Additions
-- Based on Tour_Trip_Holidays_Odisha_Tour_Packages.pdf
-- ============================================================================

-- 1. Add missing structured fields to public.tours table
ALTER TABLE public.tours ADD COLUMN IF NOT EXISTS route TEXT;
ALTER TABLE public.tours ADD COLUMN IF NOT EXISTS target_customers TEXT;
ALTER TABLE public.tours ADD COLUMN IF NOT EXISTS launch_priority INTEGER;

-- 2. Update Odisha destination with PDF Key Destinations & Experiences, Best Time, and SEO metadata
UPDATE public.destinations
SET
  attractions = '[
    {"name": "Bhubaneswar", "description": "Ancient temples (Lingaraj, Mukteshwar, Rajarani), Udayagiri & Khandagiri caves, state museum"},
    {"name": "Puri", "description": "Jagannath Temple heritage (outer viewing for non-Hindus), golden beach, craft emporia, spiritual atmosphere"},
    {"name": "Konark", "description": "UNESCO World Heritage Sun Temple, Chandrabhaga beach, stone carving workshops"},
    {"name": "Raghurajpur", "description": "Heritage crafts village, Pattachitra scroll painting, palm leaf engraving, Gotipua dance heritage"},
    {"name": "Pipili", "description": "Traditional appliqué craft village, artisan workshops, colourful market street"},
    {"name": "Nuapatna & Maniabandha", "description": "Traditional silk and cotton weaving, Khandua pata, Buddhist weaving community heritage"},
    {"name": "Sambalpur & Bargarh", "description": "Sambalpuri Ikat handloom traditions, weaver interactions, Sambalpuri folk culture"},
    {"name": "Koraput & Rayagada", "description": "Tribal heritage, scenic Eastern Ghats, weekly ethnic markets (subject to market days)"},
    {"name": "Chilika Lake (Satapada & Barkul)", "description": "Asia''s largest brackish water lagoon, Irrawaddy dolphin spotting (subject to sightings), boating"},
    {"name": "Mangalajodi", "description": "Community-managed wetland bird sanctuary, prime winter migratory birdwatching (seasonal: Nov-Feb)"},
    {"name": "Bhitarkanika National Park", "description": "Mangrove eco-system, saltwater crocodiles, boat safaris, bird nesting sites (seasonal)"}
  ]'::jsonb,
  best_time_to_visit = 'October to March (Winter months are best for weather, wildlife, migratory birds at Mangalajodi/Chilika, and festivals)',
  meta_title = 'Odisha Tour Packages | Heritage, Temples, Handlooms & Wildlife Tours',
  meta_description = 'Handcrafted Odisha tour packages from Bhubaneswar covering the Golden Triangle, Raghurajpur artisan crafts, Sambalpuri handlooms, tribal markets, Chilika Lake and Bhitarkanika mangroves.'
WHERE slug = 'odisha';

-- 3. Update the 6 Odisha Tour Packages with Routes, Target Customers, and Launch Priorities

-- Package 1: Golden Triangle (Priority 1)
UPDATE public.tours
SET
  route = 'Bhubaneswar → Puri → Konark → Bhubaneswar',
  target_customers = 'First-time visitors, cultural tourists, families',
  launch_priority = 1
WHERE slug = 'odisha-golden-triangle-tour';

-- Package 2: Art & Craft (Priority 2)
UPDATE public.tours
SET
  route = 'Bhubaneswar → Dhauli → Pipili → Raghurajpur → Puri → Bhubaneswar',
  target_customers = 'Craft lovers, cultural enthusiasts, photographers',
  launch_priority = 2
WHERE slug = 'odisha-art-craft-tour';

-- Package 3: Handloom & Textile (Priority 3)
UPDATE public.tours
SET
  route = 'Bhubaneswar → Nuapatna → Sambalpur → Bargarh → Barpali → Bhubaneswar',
  target_customers = 'Textile buyers, designers, research-oriented travellers',
  launch_priority = 3
WHERE slug = 'odisha-textile-tour';

-- Package 4: Tribal Heritage (Priority 4)
UPDATE public.tours
SET
  route = 'Bhubaneswar → Rayagada → Jeypore → Onukudelli → Kundli → Koraput → Bhubaneswar',
  target_customers = 'Anthropology enthusiasts, photographers, mature international travellers',
  launch_priority = 4
WHERE slug = 'odisha-tribal-tour';

-- Package 5: Wildlife, Mangroves & Wetlands (Priority 5)
UPDATE public.tours
SET
  route = 'Bhubaneswar → Bhitarkanika → Mangalajodi → Chilika → Bhubaneswar',
  target_customers = 'Birdwatchers, nature lovers, photographers, wildlife enthusiasts',
  launch_priority = 5
WHERE slug = 'odisha-wildlife-tour';

-- Package 6: Grand Odisha Heritage Experience (Priority 6)
UPDATE public.tours
SET
  route = 'Bhubaneswar → Konark → Puri → Chilika → Rayagada → Jeypore → Sambalpur → Bhitarkanika → Bhubaneswar',
  target_customers = 'In-depth cultural travellers, long-stay international tourists',
  launch_priority = 6
WHERE slug = 'complete-odisha-tour';
