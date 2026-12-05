"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  MapPin,
  Clock,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Compass,
  Navigation,
  Phone,
  ChevronDown,
  Map as MapIcon,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import {
  Destination,
  DestinationFAQItem,
  DestinationGalleryItem,
} from "@/types/destination";
import { Tour } from "@/types/tour";
import { Blog } from "@/types/blog";
import { EnquiryPackageInfo } from "@/types/lead";
import { formatCurrency } from "@/lib/utils";
import { SITE_CONFIG } from "@/data/seo/pageMetadata";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import DestinationInternalLinks from "@/components/seo/DestinationInternalLinks";
import { resolveClusterDestination } from "@/data/seo/destinationInternalLinks";
import MobileBottomBar from "@/components/shared/MobileBottomBar";

const EnquiryModal = dynamic(() => import("@/components/shared/EnquiryModal"), {
  ssr: false,
});

interface DestinationDetailClientProps {
  destination: Destination;
  tours: Tour[];
  nearbyDestinations: Destination[];
  faqs: DestinationFAQItem[];
  relatedBlogs: Blog[];
  relatedClusterLinks: Array<{ title: string; urlPath: string }>;
  breadcrumbItems: { name: string; href: string }[];
}

function getSafeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    return null;
  }
  return null;
}

function normalizeGalleryItem(
  item: string | DestinationGalleryItem
): DestinationGalleryItem {
  if (typeof item === "string") {
    return { url: item };
  }
  return item;
}

export default function DestinationDetailClient({
  destination,
  tours,
  nearbyDestinations,
  faqs,
  relatedBlogs,
  relatedClusterLinks,
  breadcrumbItems,
}: DestinationDetailClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTourName, setSelectedTourName] = useState(destination.name);
  const [selectedPackageInfo, setSelectedPackageInfo] = useState<
    EnquiryPackageInfo | undefined
  >(undefined);

  const openDestinationEnquiry = (ctaSource: string) => {
    setSelectedTourName(destination.name);
    setSelectedPackageInfo({
      destinationId: destination.id,
      destinationName: destination.name,
      packageImage: destination.cover_image || null,
      sourcePage: `/destinations/${destination.slug}`,
      sourceCta: ctaSource,
    });
    setModalOpen(true);
  };

  const openTourEnquiry = (tour: Tour) => {
    setSelectedTourName(tour.name);
    setSelectedPackageInfo({
      tourId: tour.id,
      tourName: tour.name,
      tourSlug: tour.slug,
      destinationId: tour.destination_id || destination.id,
      destinationName: tour.destination?.name || destination.name,
      packagePrice: tour.discounted_price || tour.price || null,
      packageImage: tour.cover_image || null,
      packageUrl:
        typeof window !== "undefined"
          ? `${window.location.origin}/tours/${tour.slug}`
          : `${SITE_CONFIG.url}/tours/${tour.slug}`,
      sourcePage: `/destinations/${destination.slug}`,
      sourceCta: `Destination Package Card: ${destination.slug}`,
    });
    setModalOpen(true);
  };

  const gallery = Array.isArray(destination.gallery_images)
    ? destination.gallery_images.map(normalizeGalleryItem).filter((g) => g.url)
    : [];

  const attractionsList = Array.isArray(destination.attractions)
    ? destination.attractions
        .map((a) => (typeof a === "string" ? a : a?.name || ""))
        .filter(Boolean)
    : [];

  const highlightsList = Array.isArray(destination.highlights)
    ? destination.highlights.filter(Boolean)
    : [];

  const quickInfoList = Array.isArray(destination.quick_info)
    ? destination.quick_info.filter((q) => q?.label && q?.value)
    : [];

  const displayedTours = tours.slice(0, 6);
  const packagesFilterHref = `/packages?search=${encodeURIComponent(
    destination.slug
  )}`;

  const whatsappUrl = `https://wa.me/919876543210?text=${encodeURIComponent(
    `Hello TourTripHolidays, I would like to plan a trip to ${destination.name}.`
  )}`;

  const validMapEmbed = getSafeExternalUrl(destination.map_embed_url);
  const mapQuery = encodeURIComponent(
    `${destination.name}, ${destination.state}, India`
  );
  const mapEmbedSrc =
    validMapEmbed ||
    `https://maps.google.com/maps?q=${mapQuery}&t=&z=10&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl =
    getSafeExternalUrl(destination.map_directions_url) ||
    `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] pb-24 md:pb-0 font-sans text-[#172B4D]">
      {/* A. Full-Width Destination Hero Section */}
      <header className="relative w-full min-h-[340px] sm:min-h-[420px] bg-[#082B50] overflow-hidden flex items-end">
        <Image
          src={destination.cover_image || "/images/destinations/kashmir.jpg"}
          alt={
            destination.cover_image_alt ||
            `${destination.name} Tour Packages - TourTripHolidays`
          }
          fill
          priority
          unoptimized
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#082B50]/90 via-[#082B50]/45 to-[#082B50]/20"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
          <div className="mb-3">
            <Breadcrumbs
              items={breadcrumbItems}
              variant="dark"
              includeSchema={false}
              className="!justify-start [&>ol]:!justify-start"
            />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F15A24] text-white text-[11px] font-bold uppercase tracking-wider mb-3 shadow-xs">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {destination.location_label ||
                `${destination.state}, India`}
            </span>
          </span>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight drop-shadow-sm">
            {destination.name}
          </h1>

          {(destination.short_description || destination.description) && (
            <p className="mt-2.5 text-sm sm:text-base text-slate-100 max-w-2xl leading-relaxed line-clamp-2">
              {destination.short_description || destination.description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-white/95 font-medium">
            {destination.best_time_to_visit && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#F15A24]" />
                <span>Best Time: {destination.best_time_to_visit}</span>
              </span>
            )}
            {destination.ideal_duration && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#F15A24]" />
                <span>Ideal Duration: {destination.ideal_duration}</span>
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 w-full space-y-12">
        {/* B. Two-Column Section: About Destination (Left) + Plan Your Trip, Nearby & Quick Info (Right) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: About Destination */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-2xl border border-[#DCEAF3] p-6 sm:p-8 shadow-xs space-y-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#082B50] font-display">
                  About {destination.name}
                </h2>
                <div className="w-12 h-1 bg-[#F15A24] rounded-full mt-2" />
              </div>

              {destination.description ? (
                <div className="text-sm sm:text-base text-slate-600 leading-relaxed whitespace-pre-line">
                  {destination.description}
                </div>
              ) : (
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Discover {destination.name} in {destination.state} with
                  TourTripHolidays. Explore curated holiday itineraries,
                  verified hotels, and private sightseeing transfers tailored
                  for families, couples, and group travelers.
                </p>
              )}

              {highlightsList.length > 0 && (
                <div className="pt-4 border-t border-[#E5EAF1]">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#082B50] mb-3">
                    Destination Highlights
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {highlightsList.map((hl, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-[#172B4D]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#F15A24] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {attractionsList.length > 0 && (
                <div className="pt-4 border-t border-[#E5EAF1]">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#082B50] mb-3">
                    Popular Attractions &amp; Places to Explore
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {attractionsList.map((attr, idx) => (
                      <span
                        key={`${attr}-${idx}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF6FC] text-[#082B50] border border-[#DCEAF3] text-xs font-semibold"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#F15A24]" />
                        <span>{attr}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Optional Destination Gallery */}
            {gallery.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#DCEAF3] p-6 shadow-xs">
                <h3 className="text-lg font-extrabold text-[#082B50] font-display mb-4">
                  {destination.name} Photo Gallery
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {gallery.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-[#DCEAF3]"
                    >
                      <Image
                        src={img.url}
                        alt={img.alt || `${destination.name} view ${idx + 1}`}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                      {img.caption && (
                        <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] px-2 py-1 truncate">
                          {img.caption}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Plan Your Trip + Nearby Destinations + Quick Info */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Plan Your Trip Card */}
            <div className="bg-[#082B50] text-white rounded-2xl p-6 shadow-lg space-y-4">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#F15A24]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Plan Your Trip</span>
                </span>
                <h3 className="text-xl font-black font-display mt-1">
                  {destination.name} Holiday Quote
                </h3>
                <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                  Get a customized itinerary with verified hotels, private cabs,
                  and transparent pricing.
                </p>
              </div>

              <div className="space-y-2 pt-1 text-xs">
                {destination.best_time_to_visit && (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/10 border border-white/10">
                    <span className="text-slate-300">Best Season</span>
                    <span className="font-bold text-white truncate max-w-[160px]">
                      {destination.best_time_to_visit}
                    </span>
                  </div>
                )}
                {destination.ideal_duration && (
                  <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/10 border border-white/10">
                    <span className="text-slate-300">Ideal Duration</span>
                    <span className="font-bold text-white">
                      {destination.ideal_duration}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/10 border border-white/10">
                  <span className="text-slate-300">Tour Packages</span>
                  <span className="font-bold text-white">
                    {tours.length} Available
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => openDestinationEnquiry("Destination Plan Card")}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#F15A24] hover:bg-[#d94815] text-white text-sm font-bold shadow-md transition-all cursor-pointer"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-bold transition-all"
                >
                  <FaWhatsapp className="w-4 h-4" />
                  <span>WhatsApp Trip Expert</span>
                </a>

                <Link
                  href={packagesFilterHref}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-all"
                >
                  <span>Browse {destination.name} Packages</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* C. Nearby Destinations Card */}
            {nearbyDestinations.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#DCEAF3] p-5 shadow-xs space-y-3">
                <h3 className="text-base font-extrabold text-[#082B50] font-display flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#F15A24]" />
                  <span>Nearby Destinations</span>
                </h3>
                <ul className="divide-y divide-[#E5EAF1]">
                  {nearbyDestinations.map((nd) => (
                    <li key={nd.id} className="py-2.5 first:pt-1 last:pb-1">
                      <Link
                        href={`/destinations/${nd.slug}`}
                        className="group flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#082B50] group-hover:text-[#F15A24] transition-colors truncate">
                            {nd.name}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {nd.short_description || nd.state}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#F15A24] shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* D. Quick Info Card */}
            <div className="bg-white rounded-2xl border border-[#DCEAF3] p-5 shadow-xs space-y-3">
              <h3 className="text-base font-extrabold text-[#082B50] font-display">
                Quick Info
              </h3>
              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-3 py-1.5 border-b border-[#E5EAF1]">
                  <dt className="text-slate-500 font-medium">State / Region</dt>
                  <dd className="font-bold text-[#082B50] text-right">
                    {destination.state}
                  </dd>
                </div>
                {destination.best_time_to_visit && (
                  <div className="flex justify-between gap-3 py-1.5 border-b border-[#E5EAF1]">
                    <dt className="text-slate-500 font-medium">Best Time</dt>
                    <dd className="font-bold text-[#082B50] text-right">
                      {destination.best_time_to_visit}
                    </dd>
                  </div>
                )}
                {destination.ideal_duration && (
                  <div className="flex justify-between gap-3 py-1.5 border-b border-[#E5EAF1]">
                    <dt className="text-slate-500 font-medium">Ideal Duration</dt>
                    <dd className="font-bold text-[#082B50] text-right">
                      {destination.ideal_duration}
                    </dd>
                  </div>
                )}
                {attractionsList.length > 0 && (
                  <div className="flex justify-between gap-3 py-1.5 border-b border-[#E5EAF1]">
                    <dt className="text-slate-500 font-medium">Top Attractions</dt>
                    <dd className="font-bold text-[#082B50] text-right">
                      {attractionsList.length} Places
                    </dd>
                  </div>
                )}
                {quickInfoList.map((item, idx) => (
                  <div
                    key={`${item.label}-${idx}`}
                    className="flex justify-between gap-3 py-1.5 border-b border-[#E5EAF1] last:border-b-0"
                  >
                    <dt className="text-slate-500 font-medium">{item.label}</dt>
                    <dd className="font-bold text-[#082B50] text-right">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </section>

        {/* E. Destination-Wise Tour Packages */}
        <section aria-label={`${destination.name} Tour Packages`}>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#F15A24]">
                Curated Itineraries
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#082B50] font-display mt-0.5">
                {destination.name} Tour Packages
              </h2>
            </div>
            {tours.length > 0 && (
              <Link
                href={packagesFilterHref}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#F15A24] hover:text-[#d94815] transition-colors shrink-0"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {displayedTours.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#DCEAF3] p-8 sm:p-10 text-center shadow-xs">
              <p className="text-sm sm:text-base font-bold text-[#082B50]">
                Custom {destination.name} packages available on request
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-lg mx-auto">
                Tell us your travel dates and preferences, and our team will
                craft a personalized {destination.name} itinerary for you.
              </p>
              <button
                type="button"
                onClick={() => openDestinationEnquiry("Empty Packages CTA")}
                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F15A24] hover:bg-[#d94815] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <span>Request Custom Itinerary</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedTours.map((tour) => {
                  const displayPrice = tour.discounted_price || tour.price || 0;
                  const hasDiscount =
                    Boolean(tour.discounted_price) &&
                    tour.price > 0 &&
                    tour.discounted_price! < tour.price;

                  return (
                    <article
                      key={tour.id}
                      className="relative bg-white rounded-2xl border border-[#DCEAF3] overflow-hidden shadow-xs hover:border-[#F15A24]/60 hover:shadow-lg active:scale-[0.99] transition-all flex flex-col group cursor-pointer"
                    >
                      <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                        {tour.cover_image ? (
                          <Image
                            src={tour.cover_image}
                            alt={tour.name}
                            fill
                            unoptimized
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#EAF6FC] text-[#082B50] text-xs font-bold">
                            {destination.name}
                          </div>
                        )}
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-[#082B50]/90 text-white text-[11px] font-bold">
                            {tour.nights}N / {tour.days}D
                          </span>
                          {tour.category && (
                            <span className="px-2.5 py-1 rounded-full bg-[#F15A24] text-white text-[11px] font-bold">
                              {tour.category}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-base font-extrabold text-[#082B50] group-hover:text-[#F15A24] transition-colors line-clamp-2 leading-snug">
                            {tour.name}
                          </h3>

                          {tour.short_description && (
                            <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">
                              {tour.short_description}
                            </p>
                          )}

                          {Array.isArray(tour.highlights) &&
                            tour.highlights.length > 0 && (
                              <ul className="mt-3 space-y-1.5">
                                {tour.highlights.slice(0, 3).map((hl, idx) => (
                                  <li
                                    key={idx}
                                    className="flex items-start gap-1.5 text-xs text-slate-600 leading-snug"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#F15A24] shrink-0 mt-0.5" />
                                    <span className="line-clamp-1">{hl}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                        </div>

                        <div className="mt-5 pt-4 border-t border-[#E5EAF1] flex items-center justify-between gap-2">
                          <div>
                            {displayPrice > 0 ? (
                              <>
                                <span className="text-[11px] text-slate-400 block">
                                  Starting from
                                </span>
                                <div className="flex items-baseline gap-1.5">
                                  <span className="text-lg font-black text-[#082B50]">
                                    {formatCurrency(displayPrice)}
                                  </span>
                                  {hasDiscount && (
                                    <span className="text-xs text-slate-400 line-through">
                                      {formatCurrency(tour.price)}
                                    </span>
                                  )}
                                </div>
                              </>
                            ) : (
                              <>
                                <span className="text-[11px] text-slate-400 block">
                                  Pricing
                                </span>
                                <span className="text-sm font-extrabold text-[#082B50]">
                                  Custom Quote
                                </span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openTourEnquiry(tour)}
                              className="relative z-10 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DCEAF3] text-[#082B50] hover:border-[#F15A24] hover:text-[#F15A24] text-xs font-bold transition-colors cursor-pointer bg-white active:scale-[0.97]"
                            >
                              Enquire
                            </button>
                            <Link
                              href={`/tours/${tour.slug}`}
                              className="min-h-[44px] inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#082B50] group-hover:bg-[#F15A24] hover:bg-[#F15A24] text-white text-xs font-bold transition-colors after:absolute after:inset-0 active:scale-[0.97]"
                            >
                              <span>View Details</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {tours.length > 6 && (
                <div className="mt-8 text-center">
                  <Link
                    href={packagesFilterHref}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#082B50] hover:bg-[#123F68] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                  >
                    <span>View All {tours.length} {destination.name} Packages</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </>
          )}
        </section>

        {/* F. Destination FAQ Section */}
        {faqs.length > 0 && (
          <section aria-labelledby="destination-faq-heading" className="pt-2">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2
                id="destination-faq-heading"
                className="text-2xl sm:text-3xl font-extrabold text-[#082B50] font-display"
              >
                {destination.name} — FAQs
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
                Common questions answered for travelers planning a trip to{" "}
                {destination.name}.
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-3">
              {faqs.map((item, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group bg-white border border-[#DCEAF3] rounded-2xl shadow-xs overflow-hidden transition-all"
                >
                  <summary className="list-none cursor-pointer px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#F5F8FC]/70 transition-colors select-none">
                    <h3 className="font-bold text-[#082B50] text-sm sm:text-base leading-snug text-left">
                      {idx + 1}. {item.question}
                    </h3>
                    <span className="w-8 h-8 rounded-full bg-[#EAF6FC] text-[#082B50] group-open:bg-[#F15A24] group-open:text-white group-open:rotate-180 flex items-center justify-center shrink-0 transition-all duration-200">
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </summary>
                  <div className="px-5 pb-4 pt-2 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-[#E5EAF1]">
                    <p>{item.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* G. Location and Map Section */}
        {destination.map_enabled !== false && (
          <section className="bg-white rounded-2xl border border-[#DCEAF3] p-6 sm:p-8 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="w-11 h-11 rounded-xl bg-[#082B50] text-[#F15A24] flex items-center justify-center shadow-xs">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#F15A24] block">
                    Visit Us
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#082B50] font-display mt-1">
                    {destination.map_heading || "Corporate Office"}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
                    {destination.map_address ||
                      `${SITE_CONFIG.address.display} · Serving ${destination.name}, ${destination.state}`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F15A24] hover:bg-[#d94815] text-white text-xs sm:text-sm font-bold shadow-xs transition-all active:scale-[0.98]"
                  >
                    <span>Get Directions</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href={`tel:${SITE_CONFIG.phoneRaw}`}
                    className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#DCEAF3] hover:border-[#082B50] bg-white text-[#082B50] text-xs sm:text-sm font-bold transition-colors active:scale-[0.98]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#F15A24]" />
                    <span>Call us</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-[#DCEAF3] bg-[#EAF6FC]">
                  <iframe
                    title={`${destination.name} Location Map`}
                    src={mapEmbedSrc}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="w-full h-full border-0 block"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* H. Destination SEO & Internal Linking Content */}
        <section
          aria-label={`${destination.name} Travel Guide`}
          className="bg-white rounded-2xl border border-[#DCEAF3] p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="space-y-2">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#082B50] font-display">
              Explore {destination.name} with TourTripHolidays
            </h2>
            {destination.seo_content ? (
              <div className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {destination.seo_content}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Plan your {destination.name} holiday with verified hotels,
                private cab transfers, and customizable sightseeing across{" "}
                {destination.state}. Browse our published{" "}
                <Link
                  href={packagesFilterHref}
                  className="text-[#F15A24] font-semibold hover:underline"
                >
                  {destination.name} tour packages
                </Link>{" "}
                or connect with our travel specialists for tailored family and
                honeymoon itineraries.
              </p>
            )}
          </div>

          {/* Verified Internal Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E5EAF1]">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#082B50] mb-2.5">
                Quick Package &amp; Destination Links
              </h3>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={packagesFilterHref}
                  className="px-3 py-1.5 rounded-full bg-[#EAF6FC] border border-[#DCEAF3] hover:border-[#F15A24] text-xs font-semibold text-[#082B50] hover:text-[#F15A24] transition-colors"
                >
                  All {destination.name} Packages
                </Link>
                <Link
                  href={`/packages?state=${encodeURIComponent(destination.state)}`}
                  className="px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#DCEAF3] hover:border-[#F15A24] text-xs font-semibold text-[#082B50] hover:text-[#F15A24] transition-colors"
                >
                  {destination.state} Tours
                </Link>
                {nearbyDestinations.map((nd) => (
                  <Link
                    key={nd.id}
                    href={`/destinations/${nd.slug}`}
                    className="px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#DCEAF3] hover:border-[#F15A24] text-xs font-semibold text-[#082B50] hover:text-[#F15A24] transition-colors"
                  >
                    {nd.name} Guide
                  </Link>
                ))}
                {relatedClusterLinks.map((cl) => (
                  <Link
                    key={cl.urlPath}
                    href={cl.urlPath}
                    className="px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#DCEAF3] hover:border-[#F15A24] text-xs font-semibold text-[#082B50] hover:text-[#F15A24] transition-colors"
                  >
                    {cl.title}
                  </Link>
                ))}
              </div>
            </div>

            {relatedBlogs.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#082B50] mb-2.5 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#F15A24]" />
                  <span>Related Travel Articles</span>
                </h3>
                <ul className="space-y-1.5">
                  {relatedBlogs.map((b) => (
                    <li key={b.id}>
                      <Link
                        href={`/blog/${b.slug}`}
                        className="text-xs sm:text-sm font-semibold text-[#082B50] hover:text-[#F15A24] transition-colors inline-flex items-center gap-1.5"
                      >
                        <ArrowRight className="w-3 h-3 text-[#F15A24] shrink-0" />
                        <span>{b.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {(() => {
          const resolvedDest = resolveClusterDestination(
            destination.name || destination.state,
            destination.slug
          );
          if (!resolvedDest) return null;
          return (
            <DestinationInternalLinks
              destinationSlug={resolvedDest.destinationSlug}
              destinationName={resolvedDest.destinationName}
            />
          );
        })()}
      </main>

      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDestination={selectedTourName}
        packageInfo={selectedPackageInfo}
      />

      <MobileBottomBar
        onOpenEnquiry={() => openDestinationEnquiry("Destination Mobile Bar")}
      />
    </div>
  );
}
