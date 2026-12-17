import { APP_CONFIG, isSupabaseEnvConfigured } from "../constants/config";
import {
  MobileDestination,
  MobileTour,
  TripEnquiryInput,
} from "../types/tour";
import { supabase } from "./supabase";

const EXCLUDED_SLUGS = new Set(["tester", "test", "sample"]);

/**
 * Genuine fallback catalog mirroring published tours from `apps/web/lib/tour-default-data.ts`
 * so the mobile app always displays all verified TourTripHolidays packages (including
 * Rajasthan, Himachal Pradesh, Meghalaya, Grand Odisha, Kashmir & Odisha) and works smoothly offline.
 */
const FALLBACK_PUBLISHED_TOURS: MobileTour[] = [
  {
    id: "a1111111-1111-4111-8111-111111111111",
    name: "4 Nights / 5 Days Kashmir Paradise Tour (Srinagar, Gulmarg, Sonamarg & Pahalgam)",
    slug: "4-night-5-days-kashmir-paradise-tour",
    short_description:
      "Experience Dal Lake houseboat stay, Sonamarg snow glaciers, Gulmarg Gondola cable car, and scenic Pahalgam Lidder River.",
    description:
      "Discover the magical beauty of Kashmir on this handcrafted 4 Nights / 5 Days holiday with a Super Deluxe Kashmiri Houseboat stay on Dal Lake, private Shikara ride, Gulmarg Gondola snow views, Sonamarg Thajiwas Glacier, and Pahalgam valleys.",
    destination_id: "778c280c-586f-493c-9279-b0ba8d0f702e",
    state: "Jammu & Kashmir",
    category: "Himalayan Escapes",
    tour_type: "Private Tour",
    cover_image: "/images/packages/kashmir-4n5d-cover.webp",
    gallery_images: [
      "/images/packages/kashmir-4n5d-cover.webp",
      "/images/packages/kashmir-gulmarg-gondola-snow.webp",
      "/images/packages/kashmir-sonamarg-glacier-winter.webp",
      "/images/packages/kashmir-pahalgam-valley-winter.webp",
      "/images/packages/kashmir-houseboat-winter.webp",
    ],
    price: 13500,
    discounted_price: 10500,
    days: 5,
    nights: 4,
    pickup_location: "Srinagar Airport (SXR)",
    drop_location: "Srinagar Airport (SXR)",
    route: "Srinagar → Sonamarg → Gulmarg → Pahalgam → Srinagar",
    tour_availability: "All Year Round",
    highlights: [
      "1-Hour Dal Lake Shikara ride across floating gardens",
      "Full-day excursion to Sonamarg Meadow of Gold & Thajiwas Glacier",
      "Gulmarg Gondola snow cable car excursion",
      "Pahalgam Valley of Shepherds along Lidder River",
      "1 Night Deluxe Kashmiri Houseboat + 3 Nights Deluxe Hotel",
    ],
    itinerary: [
      {
        day: 1,
        title: "Arrival in Srinagar & Dal Lake Houseboat Experience",
        description:
          "Airport pickup, welcome Kashmiri Kahwa at Super Deluxe Houseboat, and 1-hour evening Shikara ride on Dal Lake.",
        meals: "Dinner",
        accommodation: "Super Deluxe Houseboat (Dal Lake)",
        image: "/images/packages/kashmir-dal-lake-winter.webp",
      },
      {
        day: 2,
        title: "Srinagar to Sonamarg Excursion (Meadow of Gold)",
        description:
          "Drive along the Sindh River valley to Sonamarg and explore snow views near Thajiwas Glacier.",
        meals: "Breakfast & Dinner",
        accommodation: "3-Star Deluxe Hotel (Srinagar)",
        image: "/images/packages/kashmir-sonamarg-glacier-winter.webp",
      },
      {
        day: 3,
        title: "Srinagar to Gulmarg Day Trip",
        description:
          "Ascend to Gulmarg snow meadows with optional Gondola cable car ride and winter snow activities.",
        meals: "Breakfast & Dinner",
        accommodation: "3-Star Deluxe Hotel (Srinagar)",
        image: "/images/packages/kashmir-gulmarg-gondola-snow.webp",
      },
      {
        day: 4,
        title: "Srinagar to Pahalgam Valley Excursion",
        description:
          "Visit Pampore saffron fields, Awantipora temple ruins, and scenic Lidder River valleys in Pahalgam.",
        meals: "Breakfast & Dinner",
        accommodation: "3-Star Deluxe Hotel (Srinagar)",
        image: "/images/packages/kashmir-pahalgam-valley-winter.webp",
      },
      {
        day: 5,
        title: "Mughal Gardens Sightseeing & Departure",
        description:
          "Visit Shankaracharya Hill Temple, Nishat Bagh & Shalimar Bagh before smooth Srinagar Airport drop.",
        meals: "Breakfast",
      },
    ],
    inclusions: [
      "3 Nights Deluxe Hotel stay in Srinagar",
      "1 Night Super Deluxe Houseboat stay on Dal Lake",
      "Daily Breakfast & Dinner (MAP Plan)",
      "Dedicated private AC Sedan for all transfers & sightseeing",
      "1-Hour complimentary Shikara Ride on Dal Lake",
    ],
    exclusions: [
      "Airfare / train tickets",
      "Gulmarg Gondola tickets & local union cabs",
      "Monument entry tickets & personal expenses",
    ],
    faqs: [
      {
        question: "What is the best time to visit Kashmir for snow and winter sports?",
        answer:
          "December to February is the peak winter snow season in Kashmir. During these months, Gulmarg, Sonamarg, and Pahalgam are covered under thick snowfall, and the Gulmarg Gondola operates offering skiing, snowboarding, and snowmobile rides.",
      },
      {
        question: "Is the Gulmarg Gondola cable car ride included in this package?",
        answer:
          "Gondola cable car tickets (Phase 1 & Phase 2) must be booked online directly by travelers via the official JK Cable Car portal due to strict individual government photo ID requirements and limited daily quotas. However, our chauffeur provides complete transfer assistance to the base station.",
      },
      {
        question: "Are hotel accommodations and the Dal Lake houseboat stay included?",
        answer:
          "Yes, this package includes 3 nights in a verified 3-Star Deluxe Hotel in Srinagar (Hotel K28 Inn or equivalent) and 1 night in an authentic Super Deluxe Kashmiri Houseboat on Dal Lake, both on MAP meal plan (Breakfast & Dinner).",
      },
      {
        question: "Is dedicated private transportation provided throughout the tour?",
        answer:
          "Yes, a private sanitised sedan (Toyota Etios or Swift Dzire) with an experienced local Kashmiri driver is dedicated to your group for all airport transfers, city excursions, and highway travel between Srinagar, Gulmarg, Sonamarg, and Pahalgam.",
      },
      {
        question: "Can this Kashmir package be customized for families or honeymoon couples?",
        answer:
          "Yes! Our holiday specialists can tailor the itinerary, upgrade vehicle type (e.g., Innova Crysta or Tempo Traveller), add candle-light dinner on the houseboat, flower bed decoration, or add additional nights in Pahalgam upon request.",
      },
      {
        question: "What warm clothing should we carry during winter in Kashmir?",
        answer:
          "We recommend thermal innerwear, heavy woolen sweaters, a windproof/waterproof down jacket, woolen gloves, woolen caps, and insulated waterproof snow boots. Snow boots and jackets can also be rented locally in Tangmarg if needed.",
      },
    ],
    featured: true,
    status: "published",
  },
  {
    id: "a2222222-2222-4222-8222-222222222222",
    name: "5 Nights / 6 Days Kashmir Complete Winter Tour (Jammu to Jammu)",
    slug: "5-night-6-days-jammu-to-jammu-kashmir-tour",
    short_description:
      "Scenic Jammu to Srinagar highway drive, Gulmarg Gondola, Sonamarg glaciers, Pahalgam stay, and Dal Lake Shikara ride.",
    description:
      "Complete 5 Nights / 6 Days Kashmir tour starting and ending at Jammu in a private Innova Crysta, covering Srinagar, Gulmarg, Sonamarg, overnight Pahalgam stay, and Dal Lake Shikara cruise.",
    destination_id: "778c280c-586f-493c-9279-b0ba8d0f702e",
    state: "Jammu & Kashmir",
    category: "Himalayan Escapes",
    tour_type: "Private Tour",
    cover_image: "/images/packages/kashmir-5n6d-cover.webp",
    gallery_images: [
      "/images/packages/kashmir-5n6d-cover.webp",
      "/images/packages/kashmir-gulmarg-gondola-snow.webp",
      "/images/packages/kashmir-pahalgam-valley-winter.webp",
      "/images/packages/kashmir-dal-lake-winter.webp",
    ],
    price: 21500,
    discounted_price: 17250,
    days: 6,
    nights: 5,
    pickup_location: "Jammu Tawi Railway Station / Airport (IXJ)",
    drop_location: "Jammu Tawi Railway Station / Airport (IXJ)",
    route: "Jammu → Srinagar → Gulmarg → Sonamarg → Pahalgam → Jammu",
    tour_availability: "All Year Round",
    highlights: [
      "Private Toyota Innova Crysta from Jammu to Jammu",
      "1 Night stay in scenic Pahalgam pine valley",
      "Full-day excursions to Gulmarg & Sonamarg",
      "1-Hour Dal Lake Shikara ride at sunset",
    ],
    itinerary: [
      {
        day: 1,
        title: "Jammu to Srinagar Scenic Highway Drive",
        description: "Pickup at Jammu station/airport and drive via Banihal tunnel into Srinagar.",
        meals: "Dinner",
      },
      {
        day: 2,
        title: "Srinagar to Gulmarg Day Excursion",
        description: "Full-day snow meadow excursion and optional Gondola cable car ride.",
        meals: "Breakfast & Dinner",
      },
      {
        day: 3,
        title: "Srinagar to Sonamarg Glacier Excursion",
        description: "Explore Sindh valley and Thajiwas Glacier viewpoints.",
        meals: "Breakfast & Dinner",
      },
      {
        day: 4,
        title: "Srinagar to Pahalgam Overnight Stay",
        description: "Visit Pampore saffron fields and unwind overnight by the Lidder River.",
        meals: "Breakfast & Dinner",
      },
      {
        day: 5,
        title: "Pahalgam Valleys & Sunset Dal Lake Shikara",
        description: "Explore Betaab & Aru valleys, return to Srinagar for sunset Shikara ride.",
        meals: "Breakfast & Dinner",
      },
      {
        day: 6,
        title: "Srinagar to Jammu Departure Drop",
        description: "Morning breakfast and comfortable return transfer to Jammu.",
        meals: "Breakfast",
      },
    ],
    inclusions: [
      "4 Nights Deluxe Hotel in Srinagar + 1 Night Resort in Pahalgam",
      "Daily Breakfast & Dinner",
      "Private Innova Crysta throughout tour",
      "1-Hour Dal Lake Shikara ride",
    ],
    exclusions: ["Air/train fare", "Gondola & union cab tickets", "5% GST"],
    faqs: [
      {
        question: "What are the pickup and drop locations for this package?",
        answer:
          "This tour starts and ends at Jammu (Jammu Tawi Railway Station or Jammu Airport IXJ). Our private chauffeur receives you directly at Jammu and provides comfortable transfers through Banihal and Qazigund into the Kashmir Valley.",
      },
      {
        question: "How long does the drive take from Jammu to Srinagar?",
        answer:
          "The scenic drive along the Jammu-Srinagar National Highway (NH 44) through the Banihal Tunnel typically takes between 6 to 8 hours depending on road and traffic conditions, featuring scenic roadside stops.",
      },
      {
        question: "Are vegetarian or Jain food options available?",
        answer:
          "Yes, all partnered 3-star deluxe hotels and our Dal Lake houseboat cater wholesome vegetarian and pure Jain food prepared upon prior intimation.",
      },
      {
        question: "Are local union cabs in Pahalgam and Gulmarg required?",
        answer:
          "Yes, per transport union guidelines in Jammu & Kashmir, internal sightseeing in Pahalgam (Aru Valley, Betaab Valley, Chandanwari) and Sonamarg zero-point requires local union vehicles or ponies payable directly.",
      },
    ],
    featured: true,
    status: "published",
  },
  {
    id: "a3333333-3333-4333-8333-333333333333",
    name: "6 Nights / 7 Days Grand Kashmir Winter Discovery (Gulmarg, Srinagar, Pahalgam & Doodhpathri)",
    slug: "6-night-7-days-grand-kashmir-winter-discovery",
    short_description:
      "Overnight in Gulmarg snow bowl, 2 nights in Pahalgam, offbeat Doodhpathri, Sonamarg glacier, and Dal Lake houseboat.",
    description:
      "Grand 7-day Kashmir discovery featuring an overnight stay in Gulmarg, 2 nights in Pahalgam, untouched Doodhpathri meadows, Sonamarg glacier, and a Dal Lake Houseboat stay.",
    destination_id: "778c280c-586f-493c-9279-b0ba8d0f702e",
    state: "Jammu & Kashmir",
    category: "Himalayan Escapes",
    tour_type: "Private Tour",
    cover_image: "/images/packages/kashmir-6n7d-cover.webp",
    gallery_images: [
      "/images/packages/kashmir-6n7d-cover.webp",
      "/images/packages/kashmir-doodhpathri-snow.webp",
      "/images/packages/kashmir-houseboat-winter.webp",
      "/images/packages/kashmir-pahalgam-valley-winter.webp",
    ],
    price: 21000,
    discounted_price: 16500,
    days: 7,
    nights: 6,
    pickup_location: "Srinagar Airport (SXR)",
    drop_location: "Srinagar Airport (SXR)",
    route: "Srinagar → Gulmarg → Sonamarg → Doodhpathri → Pahalgam → Srinagar",
    tour_availability: "All Year Round",
    highlights: [
      "Overnight stay right inside Gulmarg snow bowl",
      "2 Nights unhurried stay in Pahalgam pine valley",
      "Offbeat excursion to untouched Doodhpathri meadows",
      "1 Night Deluxe Kashmiri Houseboat + Shikara ride",
    ],
    itinerary: [
      { day: 1, title: "Srinagar Arrival & Transfer to Gulmarg", description: "Airport pickup and scenic ascent to Gulmarg for overnight stay." },
      { day: 2, title: "Gulmarg Gondola & Srinagar Houseboat", description: "Morning Gondola ride, transfer to Dal Lake Houseboat & evening Shikara cruise." },
      { day: 3, title: "Sonamarg Meadow of Gold Excursion", description: "Day excursion along Sindh River to Thajiwas Glacier." },
      { day: 4, title: "Offbeat Doodhpathri Valley Excursion", description: "Explore untouched pine meadows and Shaliganga river." },
      { day: 5, title: "Transfer to Pahalgam (2 Nights)", description: "Drive via Pampore saffron fields to Pahalgam." },
      { day: 6, title: "Betaab, Aru & Chandanwari Sightseeing", description: "Full-day exploration of Pahalgam's alpine valleys." },
      { day: 7, title: "Mughal Gardens & Srinagar Airport Drop", description: "Visit Mughal Gardens and transfer to airport." },
    ],
    inclusions: [
      "1N Gulmarg + 1N Houseboat + 2N Srinagar + 2N Pahalgam",
      "Daily Breakfast & Dinner",
      "Private Tempo Traveller / Innova Crysta",
      "Complimentary 1-Hour Dal Lake Shikara Ride",
    ],
    exclusions: ["Flights/trains", "Gondola & local union taxis", "5% GST"],
    faqs: [
      {
        question: "Do guests actually get an overnight stay in Gulmarg on this tour?",
        answer:
          "Yes! Unlike most standard packages that only offer rushed day-trips, this grand discovery includes 1 full overnight stay at Hotel Zahgeer Continental right in the Gulmarg snow bowl, allowing you to enjoy morning tranquility and untouched snow before day tourists arrive.",
      },
      {
        question: "What is Doodhpathri and how accessible is it in winter?",
        answer:
          "Doodhpathri (\"Valley of Milk\") is an untouched, offbeat meadow surrounded by dense pine forests and the Shaliganga River, just 42 km from Srinagar. It is accessible by road; during heavy snow, union snow-chain vehicles are arranged.",
      },
      {
        question: "How many nights are spent in Pahalgam on this tour?",
        answer:
          "This package includes 2 full nights in Pahalgam pine valley at Hotel Pahalgam Dayz, allowing ample unhurried time to explore Betaab Valley, Aru Valley, Chandanwari, and Baisaran Valley.",
      },
      {
        question: "What is the cancellation and rescheduling policy?",
        answer:
          "Free cancellation is available up to 21 days before departure. In the event of winter flight cancellations due to heavy snowfall, dates can be rescheduled subject to hotel availability without penalty.",
      },
    ],
    featured: true,
    status: "published",
  },
  {
    id: "8259a253-d43d-433e-80f2-392ea6583426",
    name: "Odisha Golden Triangle & Heritage Experience",
    slug: "odisha-golden-triangle-tour",
    short_description:
      "Temples, Pattachitra, appliqué and the Puri–Konark coast in 5 days.",
    description:
      "A first-time-friendly journey through Odisha's heritage: ancient Kalinga temple architecture, UNESCO Konark Sun Temple, Raghurajpur Pattachitra painting demonstrations, Pipili appliqué handicrafts, and Puri golden beach.",
    destination_id: "8b39ed61-8e77-4451-a236-e71616d7a325",
    state: "Odisha",
    category: "Cultural",
    tour_type: "Customized Tour",
    cover_image: "/images/packages/odisha-golden-triangle-hd.webp",
    gallery_images: [
      "/images/packages/odisha-golden-triangle-hd.webp",
      "/images/packages/odisha-konark-wheel.webp",
      "/images/packages/odisha-pattachitra-art.webp",
      "/images/packages/odisha-pipili-applique.webp",
    ],
    price: 0,
    discounted_price: null,
    days: 5,
    nights: 4,
    pickup_location: "Bhubaneswar",
    drop_location: "Bhubaneswar",
    route: "Bhubaneswar → Dhauli → Pipili → Raghurajpur → Puri → Konark",
    tour_availability: "All Year Round",
    highlights: [
      "Ancient temple architecture & UNESCO Konark Sun Temple",
      "Raghurajpur Pattachitra scroll painting demonstrations",
      "Pipili colourful appliqué craft village",
      "Puri golden beach & living cultural heritage",
    ],
    itinerary: [
      { day: 1, title: "Arrive Bhubaneswar – Temple Heritage", description: "Arrival in Bhubaneswar and exploration of ancient Kalinga temples." },
      { day: 2, title: "Dhauli & Pipili Craft Village", description: "Visit Dhauli peace pagoda and Pipili appliqué workshops." },
      { day: 3, title: "Raghurajpur Artisan Village & Puri", description: "Interact with Pattachitra master painters at Raghurajpur and continue to Puri." },
      { day: 4, title: "Konark Sun Temple Excursion", description: "Explore UNESCO Konark Sun Temple and Chandrabhaga coastline." },
      { day: 5, title: "Return to Bhubaneswar & Departure", description: "Smooth transfer to Bhubaneswar airport or railway station." },
    ],
    inclusions: [
      "English-speaking local cultural guide",
      "Private air-conditioned transport",
      "Verified hotel accommodation",
      "Artisan village workshop visits",
    ],
    exclusions: ["Flights/trains", "Personal expenses", "Travel insurance"],
    faqs: [
      {
        question: "Can I enter the Jagannath Temple in Puri?",
        answer:
          "Non-Hindu visitors generally cannot enter the Jagannath Temple. We offer an alternative heritage experience in Puri.",
      },
      {
        question: "Is a guide included?",
        answer: "Yes, an English-speaking local guide is arranged.",
      },
      {
        question: "Can the tour be customised?",
        answer: "Yes. All tours can be customised for your group size, dates and interests.",
      },
    ],
    featured: true,
    status: "published",
  },
  {
    id: "ae83641e-8b99-49cc-9395-557de59f038f",
    name: "Odisha Art, Craft & Artisan Village Tour",
    slug: "odisha-art-craft-tour",
    short_description:
      "Meet artisans, join hands-on craft workshops and shop directly from craft communities.",
    description:
      "Join a Pattachitra painting workshop and palm-leaf engraving, see Pipili appliqué, Cuttack silver filigree (Tarakasi) and Dokra metal craft across Odisha's living craft villages.",
    destination_id: "8b39ed61-8e77-4451-a236-e71616d7a325",
    state: "Odisha",
    category: "Art & Craft",
    tour_type: "Customized Tour",
    cover_image: "/images/packages/odisha-art-craft-hd.webp",
    gallery_images: [
      "/images/packages/odisha-art-craft-hd.webp",
      "/images/packages/odisha-pattachitra-art.webp",
      "/images/packages/odisha-pipili-applique.webp",
      "/images/packages/odisha-dhokra-craft.webp",
    ],
    price: 0,
    discounted_price: null,
    days: 6,
    nights: 5,
    pickup_location: "Bhubaneswar",
    drop_location: "Bhubaneswar",
    route: "Bhubaneswar → Pipili → Raghurajpur → Puri → Cuttack → Dhenkanal",
    tour_availability: "All Year Round",
    highlights: [
      "Pattachitra painting & palm-leaf engraving workshop",
      "Pipili appliqué & Cuttack silver filigree (Tarakasi)",
      "Dhenkanal Dokra lost-wax metal casting demonstration",
    ],
    itinerary: [
      { day: 1, title: "Arrive Bhubaneswar", description: "Arrival and cultural orientation." },
      { day: 2, title: "Pipili Appliqué Workshops", description: "Explore vibrant appliqué craft studios." },
      { day: 3, title: "Raghurajpur Heritage Crafts Village", description: "Hands-on Pattachitra & palm-leaf art interaction." },
      { day: 4, title: "Puri Coastal Heritage", description: "Cultural exploration along Puri coast." },
      { day: 5, title: "Cuttack Silver Filigree (Tarakasi)", description: "Meet master silver filigree artisans in historic Cuttack." },
      { day: 6, title: "Dhenkanal Dokra Craft & Departure", description: "Dokra metal casting visit and Bhubaneswar drop." },
    ],
    inclusions: ["Local specialist guide", "Private AC vehicle", "Verified stays", "Craft studio visits"],
    exclusions: ["Flights/trains", "Personal shopping", "Travel insurance"],
    faqs: [
      {
        question: "Can I enter the Jagannath Temple in Puri?",
        answer:
          "Non-Hindu visitors generally cannot enter the Jagannath Temple. We offer an alternative heritage experience in Puri.",
      },
      {
        question: "Is a guide included?",
        answer: "Yes, an English-speaking local guide is arranged.",
      },
      {
        question: "Can the tour be customised?",
        answer: "Yes. All tours can be customised for your group size, dates and interests.",
      },
    ],
    featured: true,
    status: "published",
  },
  {
    id: "6553eb85-d29e-4564-b4ce-65bbf0bdd2c0",
    name: "Odisha Handloom, Textile & Weaving Heritage Tour",
    slug: "odisha-textile-tour",
    short_description:
      "Ikat, Sambalpuri and silk weaving with master weavers.",
    description:
      "For fashion designers, textile students, researchers and international shoppers. Explore Ikat tie-and-dye weaving, Sambalpuri textile traditions and silk and cotton weaving, meet master weavers, learn textile motifs and shop authentic handwoven textiles.",
    destination_id: "8b39ed61-8e77-4451-a236-e71616d7a325",
    state: "Odisha",
    category: "Textile & Handloom",
    tour_type: "Customized Tour",
    cover_image: "/images/packages/odisha-textile-hd.webp",
    gallery_images: [
      "/images/packages/odisha-textile-hd.webp",
      "/images/packages/odisha-sambalpuri-ikat.webp",
      "/images/packages/odisha-sambalpuri-pallu.webp",
      "/images/packages/odisha-pattachitra-art.webp",
    ],
    price: 0,
    discounted_price: null,
    days: 8,
    nights: 7,
    pickup_location: "Bhubaneswar",
    drop_location: "Bhubaneswar",
    route: "Bhubaneswar → Nuapatna → Sambalpur → Bargarh → Barpali → Bhubaneswar",
    tour_availability: "All Year Round (wildlife and boat operations are seasonal – confirm before booking)",
    highlights: [
      "Ikat tie-and-dye weaving",
      "Sambalpuri textile traditions",
      "Traditional silk and cotton weaving",
      "Meet master weavers and learn textile motifs",
      "Shop for authentic handwoven textiles",
    ],
    itinerary: [
      { day: 1, title: "Arrive Bhubaneswar", description: "Arrival and orientation." },
      { day: 2, title: "Raghurajpur", description: "Traditional village arts." },
      { day: 3, title: "Puri", description: "Local cultural experiences." },
      { day: 4, title: "Cuttack", description: "Historic city and craft experiences." },
      { day: 5, title: "Nuapatna", description: "Ikat weaving and handloom traditions." },
      { day: 6, title: "Maniabandha", description: "Ikat tie-and-dye weaving; meet master weavers." },
      { day: 7, title: "Sambalpur", description: "Sambalpuri textile traditions." },
      { day: 8, title: "Bargarh & Departure", description: "Regional weaving heritage, then departure." },
    ],
    inclusions: [
      "English-speaking local guide",
      "Private air-conditioned transport",
      "Suitable accommodation",
      "Artisan workshop / specialist visits as per itinerary",
    ],
    exclusions: [
      "International and domestic flights",
      "Personal expenses and shopping",
      "Travel insurance",
      "Anything not mentioned in inclusions",
    ],
    faqs: [
      {
        question: "Can I enter the Jagannath Temple in Puri?",
        answer: "Non-Hindu visitors generally cannot enter the Jagannath Temple. We offer an alternative heritage experience in Puri.",
      },
      {
        question: "Is a guide included?",
        answer: "Yes, an English-speaking local guide is arranged.",
      },
      {
        question: "Can the tour be customised?",
        answer: "Yes. All tours can be customised for your group size, dates and interests.",
      },
    ],
    featured: false,
    status: "published",
  },
  {
    id: "fa747435-ef0d-4f43-aea8-9bf89df2a3b8",
    name: "Odisha Tribal Culture, Village & Nature Tour",
    slug: "odisha-tribal-tour",
    short_description:
      "Tribal art, markets and Eastern Ghats landscapes – responsible cultural travel.",
    description:
      "A specialist responsible-tourism journey for anthropologists, photographers, researchers and cultural travellers: tribal art and handicrafts, weekly tribal markets (where operating days permit), Kotpad textile traditions, traditional food, village experiences and Eastern Ghats landscapes.",
    destination_id: "8b39ed61-8e77-4451-a236-e71616d7a325",
    state: "Odisha",
    category: "Tribal & Nature",
    tour_type: "Customized Tour",
    cover_image: "/images/packages/odisha-tribal-hd.webp",
    gallery_images: [
      "/images/packages/odisha-tribal-hd.webp",
      "/images/packages/odisha-tribal-cover.webp",
      "/images/packages/odisha-deomali-hills.webp",
      "/images/packages/odisha-tribal-motifs.webp",
      "/images/packages/odisha-dhokra-craft.webp",
    ],
    price: 0,
    discounted_price: null,
    days: 9,
    nights: 8,
    pickup_location: "Bhubaneswar",
    drop_location: "Bhubaneswar",
    route: "Bhubaneswar → Rayagada → Jeypore → Onukudelli → Kundli → Koraput → Bhubaneswar",
    tour_availability: "All Year Round (wildlife and boat operations are seasonal – confirm before booking)",
    highlights: [
      "Tribal art and traditional handicrafts",
      "Weekly tribal markets, where operating days permit",
      "Kotpad textile traditions",
      "Traditional food and village experiences",
      "Eastern Ghats landscapes and respectful cultural interactions",
    ],
    itinerary: [
      { day: 1, title: "Arrive Bhubaneswar", description: "Arrival and briefing on village-visit etiquette." },
      { day: 2, title: "Travel to Rayagada", description: "Journey toward the Eastern Ghats." },
      { day: 3, title: "Rayagada", description: "Tribal culture and local handicrafts." },
      { day: 4, title: "Chatikona", description: "Weekly tribal market (subject to operating day) and village experiences." },
      { day: 5, title: "Koraput", description: "Tribal art and Eastern Ghats landscapes." },
      { day: 6, title: "Koraput", description: "Village experiences and traditional food." },
      { day: 7, title: "Deomali", description: "Eastern Ghats scenery and cultural interactions." },
      { day: 8, title: "Jeypore", description: "Kotpad textile traditions and local markets." },
      { day: 9, title: "Departure", description: "Return and departure." },
    ],
    inclusions: [
      "English-speaking local guide",
      "Private air-conditioned transport",
      "Suitable accommodation",
      "Artisan workshop / specialist visits as per itinerary",
    ],
    exclusions: [
      "International and domestic flights",
      "Personal expenses and shopping",
      "Travel insurance",
      "Anything not mentioned in inclusions",
    ],
    faqs: [
      {
        question: "Can I enter the Jagannath Temple in Puri?",
        answer: "Non-Hindu visitors generally cannot enter the Jagannath Temple. We offer an alternative heritage experience in Puri.",
      },
      {
        question: "Is a guide included?",
        answer: "Yes, an English-speaking local guide is arranged.",
      },
      {
        question: "Can the tour be customised?",
        answer: "Yes. All tours can be customised for your group size, dates and interests.",
      },
    ],
    featured: false,
    status: "published",
  },
  {
    id: "fabbbe94-8ee4-4d33-87a2-f6153cb12d95",
    name: "Odisha Wildlife, Wetland & Coastal Nature Tour",
    slug: "odisha-wildlife-tour",
    short_description:
      "Birds at Mangalajodi, Chilika dolphins and Bhitarkanika mangroves.",
    description:
      "Eco-tour covering birdwatching at Mangalajodi wetlands, Chilika Lake boat excursion, Satapada Irrawaddy dolphin spotting, and Bhitarkanika mangrove safari.",
    destination_id: "8b39ed61-8e77-4451-a236-e71616d7a325",
    state: "Odisha",
    category: "Wildlife & Nature",
    tour_type: "Customized Tour",
    cover_image: "/images/packages/odisha-wildlife-hd.webp",
    gallery_images: [
      "/images/packages/odisha-wildlife-hd.webp",
      "/images/packages/odisha-mangalajodi-wetland.webp",
      "/images/packages/odisha-chilika-boats.webp",
      "/images/packages/odisha-bhitarkanika-mangroves.webp",
    ],
    price: 0,
    discounted_price: null,
    days: 6,
    nights: 5,
    pickup_location: "Bhubaneswar",
    drop_location: "Bhubaneswar",
    route: "Bhubaneswar → Mangalajodi → Chilika → Konark → Bhitarkanika",
    tour_availability: "October to March Ideal",
    highlights: [
      "Guided wetland birdwatching boat safari at Mangalajodi",
      "Chilika lagoon excursion & Satapada dolphin zone",
      "Bhitarkanika National Park mangrove boat safari",
    ],
    itinerary: [
      { day: 1, title: "Arrive Bhubaneswar", description: "Airport/station pickup and transfer." },
      { day: 2, title: "Mangalajodi Wetland Birding", description: "Country-boat birdwatching with community naturalists." },
      { day: 3, title: "Chilika Lake Excursion", description: "Lagoon cruise at Satapada." },
      { day: 4, title: "Konark Coastal Drive", description: "Visit Konark Sun Temple & coastal villages." },
      { day: 5, title: "Bhitarkanika Mangrove Safari", description: " Creek boat safari in Bhitarkanika National Park." },
      { day: 6, title: "Departure from Bhubaneswar", description: "Return transfer to Bhubaneswar." },
    ],
    inclusions: ["Naturalist guide", "Private AC transport", "Eco-resorts & hotels"],
    exclusions: ["Flights/trains", "Camera fees", "Personal expenses"],
    faqs: [
      {
        question: "Can I enter the Jagannath Temple in Puri?",
        answer:
          "Non-Hindu visitors generally cannot enter the Jagannath Temple. We offer an alternative heritage experience in Puri.",
      },
      {
        question: "Is a guide included?",
        answer: "Yes, an English-speaking local guide is arranged.",
      },
      {
        question: "Can the tour be customised?",
        answer: "Yes. All tours can be customised for your group size, dates and interests.",
      },
    ],
    featured: false,
    status: "published",
  },
  {
    id: "34e2ab8b-92a0-4ffa-accd-c7d3ec6864c8",
    name: "Grand Odisha – Complete Culture, Art, Heritage & Nature Tour",
    slug: "complete-odisha-tour",
    short_description:
      "14-day premium journey across Odisha's temples, crafts, handlooms and wild coast.",
    description:
      "Comprehensive 14-day Odisha cultural and nature circuit combining Bhubaneswar temples, Puri, Konark, Raghurajpur crafts, Sambalpuri Ikat handlooms, Chilika Lake, and Bhitarkanika mangroves.",
    destination_id: "8b39ed61-8e77-4451-a236-e71616d7a325",
    state: "Odisha",
    category: "Premium Cultural",
    tour_type: "Customized Tour",
    cover_image: "/images/packages/odisha-grand-heritage-cover.webp",
    gallery_images: [
      "/images/packages/odisha-grand-heritage-cover.webp",
      "/images/packages/odisha-konark-wheel.webp",
      "/images/packages/odisha-sambalpuri-ikat.webp",
      "/images/packages/odisha-mangalajodi-wetland.webp",
    ],
    price: 0,
    discounted_price: null,
    days: 14,
    nights: 13,
    pickup_location: "Bhubaneswar",
    drop_location: "Bhubaneswar",
    route: "Bhubaneswar → Pipili → Raghurajpur → Puri → Konark → Cuttack → Nuapatna → Chilika → Bhitarkanika",
    tour_availability: "All Year Round",
    highlights: [
      "Ancient temples and architecture",
      "Pattachitra, appliqué art, silver filigree and Dokra craft",
      "Ikat and traditional handloom experiences",
      "Artisan workshops and cultural performances",
      "Chilika and Bhitarkanika nature experiences",
      "Traditional Odia cuisine and village hospitality",
    ],
    itinerary: [
      { day: 1, title: "Arrive Bhubaneswar", description: "Arrival and orientation." },
      { day: 2, title: "Bhubaneswar", description: "Ancient temples and architecture." },
      { day: 3, title: "Dhauli", description: "Dhauli heritage." },
      { day: 4, title: "Pipili", description: "Appliqué art and artisan workshops." },
      { day: 5, title: "Raghurajpur", description: "Pattachitra and village arts." },
      { day: 6, title: "Puri", description: "Puri heritage and local cultural experiences." },
      { day: 7, title: "Konark", description: "Konark temple architecture and cultural performance." },
      { day: 8, title: "Cuttack", description: "Silver filigree (Tarakasi) and historic city." },
      { day: 9, title: "Nuapatna", description: "Ikat and handloom experiences." },
      { day: 10, title: "Dhenkanal", description: "Dokra craft and artisan communities." },
      { day: 11, title: "Chilika", description: "Nature experiences at Chilika." },
      { day: 12, title: "Chilika", description: "Boat excursion and village hospitality." },
      { day: 13, title: "Bhitarkanika", description: "Mangrove nature experience." },
      { day: 14, title: "Departure", description: "Return and departure." },
    ],
    inclusions: [
      "English-speaking local guide",
      "Private air-conditioned transport",
      "Suitable accommodation",
      "Artisan workshop / specialist visits as per itinerary",
    ],
    exclusions: [
      "International and domestic flights",
      "Personal expenses and shopping",
      "Travel insurance",
      "Anything not mentioned in inclusions",
    ],
    faqs: [
      {
        question: "Can I enter the Jagannath Temple in Puri?",
        answer:
          "Non-Hindu visitors generally cannot enter the Jagannath Temple. We offer an alternative heritage experience in Puri.",
      },
      {
        question: "Is a guide included?",
        answer: "Yes, an English-speaking local guide is arranged.",
      },
      {
        question: "Can the tour be customised?",
        answer: "Yes. All tours can be customised for your group size, dates and interests.",
      },
    ],
    featured: false,
    status: "published",
  },
  {
    id: "07777777-7777-4777-8777-777777777777",
    name: "Royal Rajasthan Heritage & Forts Explorer: Jaipur, Jodhpur & Udaipur",
    slug: "rajasthan-royal-heritage-tour",
    short_description:
      "Explore Jaipur's Amber Fort & City Palace, Jodhpur's Mehrangarh Fort, Pushkar lake, and romantic boat rides on Lake Pichola in Udaipur.",
    description:
      "Immerse yourself in royal India on this handcrafted 6-day journey through Rajasthan covering Jaipur's Amber Fort & Hawa Mahal, holy Pushkar Lake, cliff-top Mehrangarh Fort in Jodhpur, and Lake Pichola sunset cruise in Udaipur.",
    destination_id: "04444444-4444-4444-8444-444444444444",
    state: "Rajasthan",
    category: "Heritage",
    tour_type: "Customized Tour",
    cover_image: "/images/packages/rajasthan-royal-cover.webp",
    gallery_images: [
      "/images/packages/rajasthan-royal-cover.webp",
      "/images/packages/packages-hero-rajasthan.webp",
      "/images/destinations/rajasthan.jpg",
    ],
    price: 26999,
    discounted_price: 21999,
    days: 6,
    nights: 5,
    pickup_location: "Jaipur Airport / Railway Station",
    drop_location: "Udaipur Airport / Railway Station",
    route: "Jaipur → Pushkar → Jodhpur → Udaipur",
    tour_availability: "October to March Ideal",
    highlights: [
      "Majestic Amber Fort, Hawa Mahal & City Palace in Jaipur",
      "Sacred Pushkar Lake & Brahma Temple visit",
      "Colossal Mehrangarh Fort & Jaswant Thada in Jodhpur",
      "Romantic sunset boat cruise on Lake Pichola in Udaipur",
    ],
    itinerary: [
      { day: 1, title: "Arrival in Jaipur (Pink City)", description: "Airport/station pickup, heritage hotel check-in, Birla Temple & bazaars." },
      { day: 2, title: "Jaipur Forts & Royal Palaces", description: "Visit Amber Fort, Jantar Mantar, Hawa Mahal & City Palace." },
      { day: 3, title: "Jaipur to Jodhpur via Pushkar", description: "Stop at holy Pushkar Lake en route to the Blue City of Jodhpur." },
      { day: 4, title: "Mehrangarh Fort & Drive to Udaipur", description: "Tour Mehrangarh Fort & Jaswant Thada before proceeding to Udaipur." },
      { day: 5, title: "Udaipur City Palace & Lake Pichola Cruise", description: "Explore City Palace, Saheliyon-ki-Bari & evening boat ride on Lake Pichola." },
      { day: 6, title: "Departure from Udaipur", description: "Breakfast and smooth drop at Udaipur Airport / Station." },
    ],
    inclusions: [
      "5 Nights verified heritage & boutique hotels",
      "Daily breakfast",
      "Private AC sedan/SUV for all transfers & sightseeing",
      "Lake Pichola sunset boat cruise in Udaipur",
    ],
    exclusions: ["Air/train fares", "Monument entry tickets", "Personal expenses"],
    faqs: [
      {
        question: "What is the best time to visit Rajasthan?",
        answer: "The ideal season is October through March when the desert weather is pleasant and sunny.",
      },
      {
        question: "Can we add Jaisalmer desert camping to this package?",
        answer:
          "Yes, this package is 100% customizable. We can easily extend it by 2 nights for Jaisalmer desert camp and camel safari.",
      },
      {
        question: "Are airport transfers included?",
        answer:
          "Yes, private transfers from Jaipur airport on arrival and to Udaipur airport on departure are fully included.",
      },
    ],
    featured: true,
    status: "published",
  },
  {
    id: "a4444444-4444-4444-8444-444444444444",
    name: "5 Nights / 6 Days Enchanting Himachal Tour (Manali & Shimla)",
    slug: "enchanting-himachal-manali-shimla",
    short_description:
      "Snow-capped mountains, Solang Valley adventure, Atal Tunnel drive, and Mall Road walks.",
    description:
      "Discover the majestic hill stations of Himachal Pradesh covering Shimla Ridge, Kufri viewpoints, Kullu river valley, Manali Hadimba Temple, Solang Valley snow activities, and Atal Tunnel.",
    destination_id: "02222222-2222-4222-8222-222222222222",
    state: "Himachal Pradesh",
    category: "Family",
    tour_type: "Customized Tour",
    cover_image: "/images/packages/himachal.jpg",
    gallery_images: [
      "/images/packages/himachal.jpg",
      "/images/destinations/himachal.jpg",
      "/images/banners/cta-mountains.jpg",
    ],
    price: 19999,
    discounted_price: 15499,
    days: 6,
    nights: 5,
    pickup_location: "Delhi Airport / Chandigarh Station",
    drop_location: "Delhi Airport / Chandigarh Station",
    route: "Delhi/Chandigarh → Shimla → Kufri → Kullu → Manali → Solang Valley",
    tour_availability: "All Year Round",
    highlights: [
      "Solang Valley snow adventures & Atal Tunnel drive",
      "Colonial Shimla Mall Road, Ridge & Kufri viewpoints",
      "Hadimba Devi Temple & Vashisht hot springs in Manali",
      "Private AC vehicle with experienced mountain chauffeur",
    ],
    itinerary: [
      { day: 1, title: "Delhi / Chandigarh to Shimla", description: "Scenic Himalayan ascent to Shimla & evening Mall Road walk." },
      { day: 2, title: "Kufri Excursion & Shimla Ridge", description: "Visit Kufri snow viewpoints, Christ Church & Lakkar Bazaar." },
      { day: 3, title: "Shimla to Manali via Kullu Valley", description: "Drive along Beas River with optional Kullu rafting stop." },
      { day: 4, title: "Solang Valley & Atal Tunnel", description: "Full-day snow excursion to Solang Valley & Atal Tunnel." },
      { day: 5, title: "Manali Local Sightseeing", description: "Hadimba Temple, Vashisht Springs & Old Manali cafes." },
      { day: 6, title: "Return Transfer to Chandigarh / Delhi", description: "Check-out and onward departure drop." },
    ],
    inclusions: [
      "2 Nights Shimla + 3 Nights Manali Deluxe Hotels",
      "Daily Breakfast & Dinner (MAP Plan)",
      "Private AC vehicle for entire circuit",
    ],
    exclusions: ["Flights/trains", "Adventure sport fees", "5% GST"],
    faqs: [
      {
        question: "What is the best time to visit Shimla and Manali?",
        answer:
          "For snow lovers and winter activities, December to February is peak winter. For pleasant weather, lush apple orchards, and comfortable sightseeing, March to June is the most popular time.",
      },
      {
        question: "Is Solang Valley and Atal Tunnel drive included in this tour?",
        answer:
          "Yes, this package includes a full day excursion to Solang Valley and the drive through the engineering marvel of Atal Tunnel toward Sissu (subject to weather and administration permits).",
      },
      {
        question: "What type of vehicle is provided for mountain travel?",
        answer:
          "A dedicated private sedan (Swift Dzire or Toyota Etios) with an experienced mountain driver is provided for couples and small families. Larger groups are provided an Innova Crysta or Tempo Traveller.",
      },
      {
        question: "Can this package be customized to include Rohtang Pass?",
        answer:
          "Yes, our travel specialists can assist with the local NGT green permit taxi booking for Rohtang Pass during its open season (May to October).",
      },
    ],
    featured: true,
    status: "published",
  },
  {
    id: "a6666666-6666-4666-8666-666666666666",
    name: "5 Nights / 6 Days Meghalaya Living Roots & Waterfalls Tour",
    slug: "meghalaya-living-roots-waterfalls",
    short_description:
      "Double Decker Living Root Bridge, crystal clear Dawki river boating, Cherrapunjee waterfalls, and Shillong.",
    description:
      "Explore the Abode of Clouds covering Umiam Lake, Shillong, roaring Nohkalikai Falls in Cherrapunjee, Nongriat Double Decker Living Root Bridge, Mawlynnong cleanest village, and Dawki's crystal-clear Umngot River.",
    destination_id: "05555555-5555-4555-8555-555555555555",
    state: "Meghalaya",
    category: "Adventure",
    tour_type: "Customized Tour",
    cover_image: "/images/destinations/assam.jpg",
    gallery_images: [
      "/images/destinations/assam.jpg",
      "/images/banners/cta-mountains.jpg",
      "/images/banners/why-choose.jpg",
    ],
    price: 23999,
    discounted_price: 19999,
    days: 6,
    nights: 5,
    pickup_location: "Guwahati Airport (GAU) / Railway Station",
    drop_location: "Guwahati Airport (GAU) / Railway Station",
    route: "Guwahati → Shillong → Cherrapunjee → Mawlynnong → Dawki → Guwahati",
    tour_availability: "October to May",
    highlights: [
      "Double Decker Living Root Bridge trek in Nongriat",
      "Crystal-clear Umngot River boating in Dawki",
      "Mawlynnong – Asia's cleanest village walk",
      "Nohkalikai Falls & Mawsmai Limestone Caves",
    ],
    itinerary: [
      { day: 1, title: "Guwahati to Shillong via Umiam Lake", description: "Pickup at Guwahati and scenic drive to Shillong." },
      { day: 2, title: "Shillong to Cherrapunjee Waterfalls", description: "Visit Nohkalikai Falls, Seven Sisters Falls & Mawsmai Cave." },
      { day: 3, title: "Double Decker Living Root Bridge Trek", description: "Day trek to Nongriat root bridge & turquoise natural pools." },
      { day: 4, title: "Mawlynnong Village & Dawki River", description: "Walk Asia's cleanest village and boat on crystal-clear Umngot River." },
      { day: 5, title: "Shillong Peak & Laitlum Canyons", description: "Explore Elephant Falls, Don Bosco Museum & Laitlum gorge." },
      { day: 6, title: "Shillong to Guwahati Departure", description: "Return drive to Guwahati Airport / Station." },
    ],
    inclusions: [
      "3 Nights Shillong + 2 Nights Cherrapunjee Deluxe Stays",
      "Daily Breakfast & Dinner",
      "Private sanitized Sedan / SUV throughout trip",
    ],
    exclusions: ["Flights/trains", "Dawki boating fee", "5% GST"],
    faqs: [
      {
        question: "What is the best time to visit Meghalaya?",
        answer:
          "October to April is the best season to visit Meghalaya when rainfall subsides, roads are clear, and the waters of Umngot River in Dawki are crystal clear and transparent like glass.",
      },
      {
        question: "How difficult is the Double Decker Living Root Bridge trek?",
        answer:
          "The trek to the Double Decker Living Root Bridge in Nongriat involves descending and ascending approximately 3,000 steps from Tyrna village. It requires moderate fitness and takes 4 to 6 hours round-trip. Bamboo trekking poles are readily available.",
      },
      {
        question: "What is the arrival and departure point for this tour?",
        answer:
          "The tour begins and ends at Guwahati (Guwahati Airport GAU or Guwahati Railway Station GHY). Our private chauffeur receives you at Guwahati and drives you comfortably to Shillong.",
      },
      {
        question: "Is hot water and good accommodation available in Cherrapunjee?",
        answer:
          "Yes, our selected resorts in Cherrapunjee feature verified clean amenities, running hot geysers, mountain views, and multi-cuisine restaurants.",
      },
    ],
    featured: true,
    status: "published",
  },
];

const FALLBACK_DESTINATIONS: MobileDestination[] = [
  {
    id: "778c280c-586f-493c-9279-b0ba8d0f702e",
    name: "Jammu & Kashmir",
    slug: "jammu-and-kashmir",
    state: "Jammu & Kashmir",
    description:
      "Paradise on Earth with serene Dal Lake houseboats, Gulmarg snow peaks, Sonamarg glaciers, and pine-lined Pahalgam valleys.",
    cover_image: "/images/packages/kashmir-4n5d-cover.webp",
    best_time_to_visit: "All Year Round (Dec–Feb for snow, Mar–Oct for lush valleys)",
    attractions: ["Srinagar Dal Lake", "Gulmarg Gondola", "Pahalgam Valley", "Sonamarg Glacier", "Doodhpathri"],
    status: "published",
  },
  {
    id: "8b39ed61-8e77-4451-a236-e71616d7a325",
    name: "Odisha",
    slug: "odisha",
    state: "Odisha",
    description:
      "Soul of Incredible India — ancient Kalinga temples, UNESCO Konark Sun Temple, Raghurajpur Pattachitra villages, Chilika dolphins, and Bhitarkanika mangroves.",
    cover_image: "/images/destinations/odisha.jpg",
    best_time_to_visit: "October to March",
    attractions: ["Bhubaneswar", "Puri", "Konark Sun Temple", "Raghurajpur", "Chilika Lake", "Bhitarkanika"],
    status: "published",
  },
  {
    id: "04444444-4444-4444-8444-444444444444",
    name: "Rajasthan",
    slug: "rajasthan",
    state: "Rajasthan",
    description:
      "Land of Kings renowned for Amber Fort, cliff-top Mehrangarh Fort, sacred Pushkar, and romantic Lake Pichola palaces in Udaipur.",
    cover_image: "/images/destinations/rajasthan.jpg",
    best_time_to_visit: "October to March",
    attractions: ["Jaipur", "Jodhpur", "Udaipur", "Pushkar", "Jaisalmer"],
    status: "published",
  },
  {
    id: "02222222-2222-4222-8222-222222222222",
    name: "Himachal Pradesh",
    slug: "himachal-pradesh",
    state: "Himachal Pradesh",
    description:
      "Majestic Himalayan hill stations, Solang snow valley, Atal Tunnel mountain drives, and colonial Shimla pine trails.",
    cover_image: "/images/destinations/himachal.jpg",
    best_time_to_visit: "March to June & December to February",
    attractions: ["Manali", "Shimla", "Solang Valley", "Kufri", "Atal Tunnel"],
    status: "published",
  },
  {
    id: "05555555-5555-4555-8555-555555555555",
    name: "Meghalaya",
    slug: "meghalaya",
    state: "Meghalaya",
    description:
      "Abode of Clouds featuring Double Decker Living Root Bridges, roaring Cherrapunjee waterfalls, and crystal-clear Dawki waters.",
    cover_image: "/images/destinations/assam.jpg",
    best_time_to_visit: "October to May",
    attractions: ["Shillong", "Cherrapunjee", "Dawki", "Mawlynnong", "Umiam Lake"],
    status: "published",
  },
];

function normalizeMobileTour(
  raw: Record<string, unknown>,
  fallbackTour?: MobileTour | null
): MobileTour {
  const dest = (raw.destination || raw.destinations || undefined) as
    | Partial<MobileDestination>
    | undefined;

  const rawGallery = Array.isArray(raw.gallery_images)
    ? (raw.gallery_images as string[])
    : [];
  const rawHighlights = Array.isArray(raw.highlights)
    ? (raw.highlights as string[])
    : [];
  const rawItinerary = Array.isArray(raw.itinerary)
    ? (raw.itinerary as MobileTour["itinerary"])
    : [];
  const rawInclusions = Array.isArray(raw.inclusions)
    ? (raw.inclusions as string[])
    : [];
  const rawExclusions = Array.isArray(raw.exclusions)
    ? (raw.exclusions as string[])
    : [];
  const rawFaqs = Array.isArray(raw.faqs)
    ? (raw.faqs as MobileTour["faqs"])
    : [];

  return {
    id: String(raw.id || ""),
    name: String(raw.name || ""),
    slug: String(raw.slug || ""),
    short_description: raw.short_description ? String(raw.short_description) : null,
    description: raw.description ? String(raw.description) : null,
    destination_id: raw.destination_id ? String(raw.destination_id) : null,
    destination: dest,
    state: String(raw.state || dest?.state || dest?.name || "India"),
    category: String(raw.category || "Family"),
    tour_type: String(raw.tour_type || "Customized Tour"),
    cover_image: raw.cover_image
      ? String(raw.cover_image)
      : fallbackTour?.cover_image || null,
    gallery_images:
      rawGallery.length > 0 ? rawGallery : fallbackTour?.gallery_images || [],
    price: Number(raw.price || 0),
    discounted_price:
      raw.discounted_price !== null && raw.discounted_price !== undefined
        ? Number(raw.discounted_price)
        : null,
    days: Number(raw.days || 1),
    nights: Number(raw.nights || 0),
    pickup_location: raw.pickup_location ? String(raw.pickup_location) : null,
    drop_location: raw.drop_location ? String(raw.drop_location) : null,
    route: raw.route ? String(raw.route) : fallbackTour?.route || null,
    tour_availability: raw.tour_availability
      ? String(raw.tour_availability)
      : "All Year Round",
    highlights:
      rawHighlights.length > 0 ? rawHighlights : fallbackTour?.highlights || [],
    itinerary:
      rawItinerary.length > 0 ? rawItinerary : fallbackTour?.itinerary || [],
    inclusions:
      rawInclusions.length > 0 ? rawInclusions : fallbackTour?.inclusions || [],
    exclusions:
      rawExclusions.length > 0 ? rawExclusions : fallbackTour?.exclusions || [],
    faqs: rawFaqs.length > 0 ? rawFaqs : fallbackTour?.faqs || [],
    featured: Boolean(raw.featured),
    status: raw.status === "draft" ? "draft" : "published",
  };
}

export function formatInrPrice(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export async function fetchPublishedCatalog(): Promise<{
  tours: MobileTour[];
  destinations: MobileDestination[];
}> {
  const fallbackBySlug = new Map(
    FALLBACK_PUBLISHED_TOURS.map((t) => [t.slug.toLowerCase(), t])
  );

  let tours: MobileTour[] = [...FALLBACK_PUBLISHED_TOURS];
  let liveDests: MobileDestination[] = [];

  if (isSupabaseEnvConfigured()) {
    try {
      const [toursRes, destsRes] = await Promise.all([
        supabase
          .from("tours")
          .select(
            "id, name, slug, short_description, description, destination_id, state, category, tour_type, cover_image, gallery_images, price, discounted_price, days, nights, pickup_location, drop_location, tour_availability, highlights, itinerary, inclusions, exclusions, featured, status, destination:destinations(id, name, slug, state)"
          )
          .eq("status", "published")
          .order("featured", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("destinations")
          .select(
            "id, name, slug, state, description, cover_image, best_time_to_visit, attractions, status"
          )
          .eq("status", "published")
          .order("name", { ascending: true }),
      ]);

      if (!toursRes.error && Array.isArray(toursRes.data) && toursRes.data.length > 0) {
        const cleanedLive = toursRes.data
          .filter((row) => {
            const slug = String(row.slug || "").trim().toLowerCase();
            const name = String(row.name || "").trim().toLowerCase();
            return (
              row.status === "published" &&
              slug.length > 0 &&
              !EXCLUDED_SLUGS.has(slug) &&
              !EXCLUDED_SLUGS.has(name)
            );
          })
          .map((row) =>
            normalizeMobileTour(
              row as unknown as Record<string, unknown>,
              fallbackBySlug.get(String(row.slug || "").toLowerCase()) || null
            )
          );

        const seenSlugs = new Set(cleanedLive.map((t) => t.slug.toLowerCase()));
        const missingFallbacks = FALLBACK_PUBLISHED_TOURS.filter(
          (f) => !seenSlugs.has(f.slug.toLowerCase())
        );

        tours = [...cleanedLive, ...missingFallbacks];
      }

      if (!destsRes.error && Array.isArray(destsRes.data)) {
        liveDests = destsRes.data as MobileDestination[];
      }
    } catch (err) {
      console.warn("[tourCatalogService] Falling back to bundled catalog:", err);
    }
  }

  // Merge live destinations with fallback destinations that have published tours
  const destMap = new Map<string, MobileDestination>();
  for (const d of liveDests) {
    destMap.set(d.state.trim().toLowerCase(), { ...d });
  }
  for (const fd of FALLBACK_DESTINATIONS) {
    const key = fd.state.trim().toLowerCase();
    if (!destMap.has(key)) {
      destMap.set(key, { ...fd });
    } else {
      const existing = destMap.get(key)!;
      if (!existing.cover_image) {
        existing.cover_image = fd.cover_image;
      }
    }
  }

  // Attach live published tour counts per destination
  const destinations: MobileDestination[] = Array.from(destMap.values())
    .map((dest) => {
      const dKey = dest.state.trim().toLowerCase();
      const count = tours.filter((t) => {
        const ts = t.state.trim().toLowerCase();
        return (
          ts === dKey ||
          (dKey.includes("kashmir") && ts.includes("kashmir")) ||
          (dKey.includes("odisha") && ts.includes("odisha"))
        );
      }).length;
      return {
        ...dest,
        tourCount: count,
      };
    })
    .filter((d) => (d.tourCount || 0) > 0)
    .sort((a, b) => (b.tourCount || 0) - (a.tourCount || 0));

  return { tours, destinations };
}

/**
 * Submits a customer trip enquiry directly to existing Supabase `public.bookings`
 * so enquiries appear immediately inside the TourTripHolidays Admin Panel.
 */
export async function submitMobileTripEnquiry(
  input: TripEnquiryInput
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseEnvConfigured()) {
    return {
      success: false,
      error: "Supabase is not configured in app/.env.",
    };
  }

  try {
    // Verify active JWT so we never send a stale user_id that disagrees with auth.uid() under RLS
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id || null;

    // Normalize travelDate to valid YYYY-MM-DD (default 7 days out if invalid)
    let isoDate = input.travelDate.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
      const future = new Date();
      future.setDate(future.getDate() + 7);
      isoDate = future.toISOString().split("T")[0];
    }

    const rawPhone = input.customerPhone.trim();
    const countryCode = (input.countryCode || "+91").trim();
    const formattedPhone = rawPhone.startsWith("+")
      ? rawPhone
      : `${countryCode} ${rawPhone}`;

    // Format special_requests identically to website `/api/bookings/route.ts`
    const inquiryItems: string[] = [];
    if (userId) {
      inquiryItems.push(`Customer ID: ${userId}`);
    }
    if (input.tourName) {
      inquiryItems.push(
        `Tour / Package: ${input.tourName}${
          input.destinationName &&
          !input.tourName.includes(input.destinationName)
            ? ` (${input.destinationName})`
            : ""
        }`
      );
    }
    if (input.travellingWith) {
      inquiryItems.push(`Travelling With: ${input.travellingWith}`);
    }
    if (input.flightAssistance) {
      inquiryItems.push(`Flight Assistance: ${input.flightAssistance}`);
    }
    if (input.travelDateFlexibility) {
      inquiryItems.push(`Date Flexibility: ${input.travelDateFlexibility}`);
    }
    if (input.bookingTimeline) {
      inquiryItems.push(`Booking Timeline: ${input.bookingTimeline}`);
    }
    if (input.preferredContactTime) {
      inquiryItems.push(`Best Time to Contact: ${input.preferredContactTime}`);
    }
    inquiryItems.push("Source: Mobile App (Multi-Step Enquiry Modal)");
    if (input.specialRequests?.trim()) {
      inquiryItems.push(`Customer Note: ${input.specialRequests.trim()}`);
    }

    const formattedSpecialRequests = `• ${inquiryItems.join("\n• ")}`;

    const isUuid =
      typeof input.tourId === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        input.tourId
      );

    const { error } = await supabase.from("bookings").insert({
      tour_id: isUuid ? input.tourId : null,
      user_id: userId,
      customer_name: input.customerName.trim(),
      customer_email: input.customerEmail.trim().toLowerCase(),
      customer_phone: formattedPhone,
      travellers_count: Math.max(1, input.travellersCount || 2),
      travel_date: isoDate,
      total_price: Math.max(0, input.estimatedPrice || 0),
      status: "pending",
      special_requests: formattedSpecialRequests,
    });

    if (error) {
      // Retry without tour_id foreign key if tour was from fallback catalog not yet seeded in DB
      if (isUuid && error.code === "23503") {
        const retry = await supabase.from("bookings").insert({
          tour_id: null,
          user_id: userId,
          customer_name: input.customerName.trim(),
          customer_email: input.customerEmail.trim().toLowerCase(),
          customer_phone: formattedPhone,
          travellers_count: Math.max(1, input.travellersCount || 2),
          travel_date: isoDate,
          total_price: Math.max(0, input.estimatedPrice || 0),
          status: "pending",
          special_requests: formattedSpecialRequests,
        });
        if (!retry.error) return { success: true };
      }

      // Fallback for signed-in users via live HTTPS website API if direct Supabase RLS hasn't been migrated yet
      const isRlsViolation =
        error.code === "42501" ||
        error.message.toLowerCase().includes("row-level security");

      if (isRlsViolation && userId && APP_CONFIG.siteUrl.startsWith("https://")) {
        try {
          const apiRes = await fetch(`${APP_CONFIG.siteUrl}/api/bookings`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              user_id: userId,
              customer_id: userId,
              tour_id: isUuid ? input.tourId : null,
              tour_name: input.tourName || "Custom Holiday Package",
              destination_name: input.destinationName || null,
              customer_name: input.customerName.trim(),
              country_code: countryCode,
              customer_phone: rawPhone,
              customer_email: input.customerEmail.trim().toLowerCase(),
              travellers_count: Math.max(1, input.travellersCount || 2),
              travel_date: isoDate,
              total_price: Math.max(0, input.estimatedPrice || 0),
              travelling_with: input.travellingWith,
              booking_timeline: input.bookingTimeline,
              travel_date_flexibility: input.travelDateFlexibility,
              flight_assistance: input.flightAssistance,
              preferred_contact_time: input.preferredContactTime,
              message: input.specialRequests?.trim() || null,
              source_page: "Mobile App",
              source_cta: "Multi-Step Enquiry Modal",
            }),
          });
          if (apiRes.ok) {
            const apiJson = await apiRes.json().catch(() => ({}));
            if (apiJson?.success) return { success: true };
          }
        } catch {}
      }

      if (isRlsViolation) {
        return {
          success: false,
          error:
            "Bookings RLS policy on Supabase blocked direct submission. Run Section 5 of database_migration_phase_1.txt in Supabase SQL Editor to enable mobile enquiries.",
        };
      }

      return {
        success: false,
        error: error.message || "Could not submit your enquiry right now.",
      };
    }

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Network error while submitting enquiry.",
    };
  }
}
