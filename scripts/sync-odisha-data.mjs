import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Parse .env
const env = fs.readFileSync('.env', 'utf8');
const envVars = {};
env.split('\n').forEach(line => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = match[2] || '';
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
    envVars[match[1]] = value.trim();
  }
});

const supabaseUrl = envVars['NEXT_PUBLIC_SUPABASE_URL'];
const supabaseKey = envVars['SUPABASE_SERVICE_ROLE_KEY'] || envVars['NEXT_PUBLIC_SUPABASE_ANON_KEY'];

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const attractions = [
  { name: "Bhubaneswar", description: "Ancient temples (Lingaraj, Mukteshwar, Rajarani), Udayagiri & Khandagiri caves, state museum" },
  { name: "Puri", description: "Jagannath Temple heritage (outer viewing for non-Hindus), golden beach, craft emporia, spiritual atmosphere" },
  { name: "Konark", description: "UNESCO World Heritage Sun Temple, Chandrabhaga beach, stone carving workshops" },
  { name: "Raghurajpur", description: "Heritage crafts village, Pattachitra scroll painting, palm leaf engraving, Gotipua dance heritage" },
  { name: "Pipili", description: "Traditional appliqué craft village, artisan workshops, colourful market street" },
  { name: "Nuapatna & Maniabandha", description: "Traditional silk and cotton weaving, Khandua pata, Buddhist weaving community heritage" },
  { name: "Sambalpur & Bargarh", description: "Sambalpuri Ikat handloom traditions, weaver interactions, Sambalpuri folk culture" },
  { name: "Koraput & Rayagada", description: "Tribal heritage, scenic Eastern Ghats, weekly ethnic markets (subject to market days)" },
  { name: "Chilika Lake (Satapada & Barkul)", description: "Asia's largest brackish water lagoon, Irrawaddy dolphin spotting (subject to sightings), boating" },
  { name: "Mangalajodi", description: "Community-managed wetland bird sanctuary, prime winter migratory birdwatching (seasonal: Nov-Feb)" },
  { name: "Bhitarkanika National Park", description: "Mangrove eco-system, saltwater crocodiles, boat safaris, bird nesting sites (seasonal)" },
];

const bestTime = "October to March (Winter months are best for weather, wildlife, migratory birds at Mangalajodi/Chilika, and festivals)";
const metaTitle = "Odisha Tour Packages | Heritage, Temples, Handlooms & Wildlife Tours";
const metaDesc = "Handcrafted Odisha tour packages from Bhubaneswar covering the Golden Triangle, Raghurajpur artisan crafts, Sambalpuri handlooms, tribal markets, Chilika Lake and Bhitarkanika mangroves.";

async function run() {
  console.log('1. Updating public.destinations for slug = "odisha"...');
  const { data: destData, error: destError } = await supabase
    .from('destinations')
    .update({
      attractions,
      best_time_to_visit: bestTime,
      meta_title: metaTitle,
      meta_description: metaDesc,
    })
    .eq('slug', 'odisha')
    .select();

  if (destError) {
    console.error('Error updating destination:', destError);
  } else {
    console.log('Successfully updated destination:', destData);
  }

  console.log('2. Testing update on public.tours for new columns (route, target_customers, launch_priority)...');
  const packagesMeta = [
    {
      slug: 'odisha-golden-triangle-tour',
      route: 'Bhubaneswar → Puri → Konark → Bhubaneswar',
      target_customers: 'First-time visitors, cultural tourists, families',
      launch_priority: 1,
    },
    {
      slug: 'odisha-art-craft-tour',
      route: 'Bhubaneswar → Dhauli → Pipili → Raghurajpur → Puri → Bhubaneswar',
      target_customers: 'Craft lovers, cultural enthusiasts, photographers',
      launch_priority: 2,
    },
    {
      slug: 'odisha-textile-tour',
      route: 'Bhubaneswar → Nuapatna → Sambalpur → Bargarh → Barpali → Bhubaneswar',
      target_customers: 'Textile buyers, designers, research-oriented travellers',
      launch_priority: 3,
    },
    {
      slug: 'odisha-tribal-tour',
      route: 'Bhubaneswar → Rayagada → Jeypore → Onukudelli → Kundli → Koraput → Bhubaneswar',
      target_customers: 'Anthropology enthusiasts, photographers, mature international travellers',
      launch_priority: 4,
    },
    {
      slug: 'odisha-wildlife-tour',
      route: 'Bhubaneswar → Bhitarkanika → Mangalajodi → Chilika → Bhubaneswar',
      target_customers: 'Birdwatchers, nature lovers, photographers, wildlife enthusiasts',
      launch_priority: 5,
    },
    {
      slug: 'complete-odisha-tour',
      route: 'Bhubaneswar → Konark → Puri → Chilika → Rayagada → Jeypore → Sambalpur → Bhitarkanika → Bhubaneswar',
      target_customers: 'In-depth cultural travellers, long-stay international tourists',
      launch_priority: 6,
    },
  ];

  for (const pkg of packagesMeta) {
    const { data, error } = await supabase
      .from('tours')
      .update({
        route: pkg.route,
        target_customers: pkg.target_customers,
        launch_priority: pkg.launch_priority,
      })
      .eq('slug', pkg.slug)
      .select('id, slug, route, target_customers, launch_priority');

    if (error) {
      console.warn(`Could not update tours columns for ${pkg.slug}:`, error.message);
      console.log('Note: If columns route, target_customers, launch_priority do not exist in remote DB yet, run migration 008 in Supabase SQL editor.');
      break;
    } else {
      console.log(`Updated tour ${pkg.slug}:`, data);
    }
  }
}

run();
