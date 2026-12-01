import fs from 'fs';
import path from 'path';

const packagesMeta = {
  'odisha-golden-triangle-tour': {
    route: 'Bhubaneswar → Puri → Konark → Bhubaneswar',
    target_customers: 'First-time visitors, cultural tourists, families',
    launch_priority: 1,
  },
  'odisha-art-craft-tour': {
    route: 'Bhubaneswar → Dhauli → Pipili → Raghurajpur → Puri → Bhubaneswar',
    target_customers: 'Craft lovers, cultural enthusiasts, photographers',
    launch_priority: 2,
  },
  'odisha-textile-tour': {
    route: 'Bhubaneswar → Nuapatna → Sambalpur → Bargarh → Barpali → Bhubaneswar',
    target_customers: 'Textile buyers, designers, research-oriented travellers',
    launch_priority: 3,
  },
  'odisha-tribal-tour': {
    route: 'Bhubaneswar → Rayagada → Jeypore → Onukudelli → Kundli → Koraput → Bhubaneswar',
    target_customers: 'Anthropology enthusiasts, photographers, mature international travellers',
    launch_priority: 4,
  },
  'odisha-wildlife-tour': {
    route: 'Bhubaneswar → Bhitarkanika → Mangalajodi → Chilika → Bhubaneswar',
    target_customers: 'Birdwatchers, nature lovers, photographers, wildlife enthusiasts',
    launch_priority: 5,
  },
  'complete-odisha-tour': {
    route: 'Bhubaneswar → Konark → Puri → Chilika → Rayagada → Jeypore → Sambalpur → Bhitarkanika → Bhubaneswar',
    target_customers: 'In-depth cultural travellers, long-stay international tourists',
    launch_priority: 6,
  },
};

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

function updateFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Update destination object for odisha
  const oldDest = `    destination: {
      id: "8b39ed61-8e77-4451-a236-e71616d7a325",
      name: "Odisha",
      slug: "odisha",
      state: "Odisha",
      description: "Discover the Soul of Odisha – Explore Ancient Temples, Artisan Villages, Traditional Handlooms, Tribal Culture and Natural Wonders.",
      status: "published",
    },`;

  const newDest = `    destination: {
      id: "8b39ed61-8e77-4451-a236-e71616d7a325",
      name: "Odisha",
      slug: "odisha",
      state: "Odisha",
      description: "Discover the Soul of Odisha – Explore Ancient Temples, Artisan Villages, Traditional Handlooms, Tribal Culture and Natural Wonders.",
      status: "published",
      attractions: ${JSON.stringify(attractions, null, 8).replace(/^ {8}/gm, '      ')},
      best_time_to_visit: "${bestTime}",
      meta_title: "${metaTitle}",
      meta_description: "${metaDesc}",
    },`;

  while (content.includes(oldDest)) {
    content = content.replace(oldDest, newDest);
  }

  // Add route, target_customers, launch_priority to each tour
  for (const [slug, meta] of Object.entries(packagesMeta)) {
    const slugNeedle = `slug: "${slug}",`;
    if (!content.includes(slugNeedle)) {
      console.warn(`Could not find ${slug} in ${filePath}`);
      continue;
    }

    // Check if route already exists for this slug
    if (content.includes(`launch_priority: ${meta.launch_priority}`)) {
      console.log(`Already updated ${slug} in ${filePath}`);
      continue;
    }

    const targetFind = `${slugNeedle}\n    short_description:`;
    const replacement = `${slugNeedle}
    route: "${meta.route}",
    target_customers: "${meta.target_customers}",
    launch_priority: ${meta.launch_priority},
    short_description:`;

    if (content.includes(targetFind)) {
      content = content.replace(targetFind, replacement);
      console.log(`Updated ${slug} in ${filePath}`);
    } else {
      console.warn(`Pattern not matched for ${slug} in ${filePath}`);
    }
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Saved ${filePath}`);
}

updateFile('apps/web/lib/tour-default-data.ts');
updateFile('apps/admin/lib/tour-default-data.ts');
