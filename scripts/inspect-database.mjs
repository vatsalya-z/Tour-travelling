import fs from "fs";
import { createClient } from "@supabase/supabase-js";

// Parse .env
const envFile = fs.readFileSync(".env", "utf8");
const env = {};
envFile.split("\n").forEach((line) => {
  const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
  if (match) {
    let value = (match[2] || "").trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
    env[match[1]] = value;
  }
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspect() {
  console.log("Connected to Supabase:", supabaseUrl);

  // 1. Destinations
  const { data: destinations, error: destErr } = await supabase
    .from("destinations")
    .select("*");
  console.log("\n--- DESTINATIONS (count: " + (destinations ? destinations.length : 0) + ") ---");
  if (destErr) console.error("Destinations error:", destErr);
  else console.table(destinations.map((d) => ({ id: d.id, name: d.name, slug: d.slug, state: d.state, status: d.status })));

  // 2. Tours
  const { data: tours, error: toursErr } = await supabase
    .from("tours")
    .select("id, name, slug, state, status, days, nights, category, destination_id, featured");
  console.log("\n--- TOURS (count: " + (tours ? tours.length : 0) + ") ---");
  if (toursErr) console.error("Tours error:", toursErr);
  else console.table(tours);

  // 3. Inspect columns of tours table
  const { data: sampleTour } = await supabase
    .from("tours")
    .select("*")
    .limit(1);
  if (sampleTour && sampleTour[0]) {
    console.log("\n--- TOURS TABLE COLUMNS ---");
    console.log(Object.keys(sampleTour[0]));
  }

  // 4. Detailed Odisha tours in Supabase
  const { data: odishaTours } = await supabase
    .from("tours")
    .select("*")
    .ilike("state", "odisha");
  console.log("\n--- ODISHA TOURS IN SUPABASE ---");
  if (odishaTours) {
    odishaTours.forEach((t) => {
      console.log(`\n>>> [${t.slug}] ${t.name}`);
      console.log("Days/Nights:", `${t.days}D / ${t.nights}N`);
      console.log("Highlights (Experiences):", t.highlights);
      console.log("Meta Title:", t.meta_title);
      console.log("Meta Keywords:", t.meta_keywords);
      console.log("Cover Image:", t.cover_image);
      console.log("Gallery Images:", t.gallery_images);
      console.log("Tour Type:", t.tour_type);
      console.log("Pickup/Drop:", `${t.pickup_location} -> ${t.drop_location}`);
      console.log("Status:", t.status);
      console.log("Price:", t.price);
      console.log("Target Customers (field present?):", t.target_customers !== undefined ? t.target_customers : "FIELD NOT IN ROW");
      console.log("Route (field present?):", t.route !== undefined ? t.route : "FIELD NOT IN ROW");
    });
  }

  // 5. Storage Buckets
  const { data: buckets, error: bErr } = await supabase.storage.listBuckets();
  console.log("\n--- STORAGE BUCKETS ---");
  if (bErr) console.error("Buckets error:", bErr);
  else console.log(buckets.map((b) => b.name));

  // 6. Profiles
  const { data: profiles, error: profErr } = await supabase.from("profiles").select("id, role, full_name").limit(5);
  console.log("\n--- PROFILES ---");
  if (profErr) console.error("Profiles error:", profErr);
  else console.table(profiles);

  // 7. Bookings
  const { data: bookings, error: bookErr } = await supabase.from("bookings").select("id, status").limit(5);
  console.log("\n--- BOOKINGS ---");
  if (bookErr) console.error("Bookings error:", bookErr);
  else console.table(bookings);
}

inspect();
