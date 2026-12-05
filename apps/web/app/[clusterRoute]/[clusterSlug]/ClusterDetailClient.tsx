"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  MapPin,
  Clock,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Compass,
  Navigation,
  ShieldCheck,
  Calendar,
  Info,
  ListChecks,
  Map as MapIcon,
  Phone,
  ChevronDown,
  Star,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { DestinationClusterGroup, ResolvedSeoCluster } from "@/types/cluster";
import { Tour } from "@/types/tour";
import { formatCurrency } from "@/lib/utils";
import { EnquiryPackageInfo } from "@/types/lead";
import { SITE_CONFIG } from "@/data/seo/pageMetadata";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import DestinationInternalLinks from "@/components/seo/DestinationInternalLinks";
import MobileBottomBar from "@/components/shared/MobileBottomBar";

const EnquiryModal = dynamic(() => import("@/components/shared/EnquiryModal"), {
  ssr: false,
});

interface ClusterDetailClientProps {
  cluster: ResolvedSeoCluster;
  group: DestinationClusterGroup | null;
  breadcrumbItems: { name: string; href: string }[];
}

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
}

/** Centered section header with decorative orange accent lines matching the site theme. */
function SectionHeading({ eyebrow, title, subtitle }: SectionHeadingProps) {
  return (
    <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
      <div className="inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F15A24] mb-2">
        <span className="w-7 h-[2px] bg-[#F15A24] rounded-full" aria-hidden="true" />
        <span>{eyebrow}</span>
        <span className="w-7 h-[2px] bg-[#F15A24] rounded-full" aria-hidden="true" />
      </div>
      <h2 className="text-2xl sm:text-3xl font-extrabold text-[#082B50] font-display tracking-tight leading-snug">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}

interface GuideCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

/** Brand-accented info card with dark navy icon badge. */
function GuideCard({
  icon,
  title,
  subtitle,
  children,
  className = "",
}: GuideCardProps) {
  return (
    <section
      className={`bg-white rounded-2xl border border-[#DCEAF3] border-t-4 border-t-[#F15A24] shadow-xs p-5 sm:p-7 ${className}`}
    >
      <div className="flex items-start gap-3.5 mb-5">
        <div
          className="w-9 h-9 rounded-lg bg-[#082B50] text-white flex items-center justify-center shrink-0 shadow-xs"
          aria-hidden="true"
        >
          {icon}
        </div>
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-extrabold text-[#082B50] font-display leading-snug">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

interface CtaBannerProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  onOpenQuote: () => void;
  whatsappUrl: string;
}

/** Centered dark-navy rounded CTA banner with WhatsApp and Custom Quote buttons. */
function CtaBanner({
  eyebrow,
  title,
  subtitle,
  onOpenQuote,
  whatsappUrl,
}: CtaBannerProps) {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#082B50] via-[#123F68] to-[#082B50] text-white px-6 py-8 sm:px-10 sm:py-11 text-center shadow-lg">
      <div className="relative z-10 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F15A24] text-white text-[11px] font-bold uppercase tracking-wider mb-3 shadow-xs">
          <Sparkles className="w-3 h-3" />
          <span>{eyebrow}</span>
        </span>
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-black font-display tracking-tight leading-snug">
          {title}
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
          {subtitle}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-bold shadow-md transition-all"
          >
            <FaWhatsapp className="w-4 h-4" />
            <span>WhatsApp Us</span>
          </a>
          <button
            type="button"
            onClick={onOpenQuote}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer"
          >
            <span>Get Free Quote</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default function ClusterDetailClient({
  cluster,
  group,
  breadcrumbItems,
}: ClusterDetailClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTourName, setSelectedTourName] = useState(cluster.title);
  const [selectedPackageInfo, setSelectedPackageInfo] = useState<
    EnquiryPackageInfo | undefined
  >(undefined);

  const locationLabel = cluster.cityName || cluster.stateName;

  const openEnquiryForCluster = (ctaSource: string) => {
    setSelectedTourName(cluster.title);
    setSelectedPackageInfo({
      destinationName: cluster.destinationName,
      sourcePage: cluster.urlPath,
      sourceCta: ctaSource,
    });
    setModalOpen(true);
  };

  const openEnquiryForTour = (tour: Tour) => {
    setSelectedTourName(tour.name);
    setSelectedPackageInfo({
      tourId: tour.id,
      tourName: tour.name,
      tourSlug: tour.slug,
      destinationId: tour.destination_id || null,
      destinationName:
        tour.destination?.name || tour.state || cluster.destinationName,
      packagePrice: tour.discounted_price || tour.price || null,
      packageImage: tour.cover_image || null,
      packageUrl:
        typeof window !== "undefined"
          ? `${window.location.origin}/tours/${tour.slug}`
          : `https://tourtripholidays.com/tours/${tour.slug}`,
      sourcePage: cluster.urlPath,
      sourceCta: `Cluster Card: ${cluster.clusterSlug}`,
    });
    setModalOpen(true);
  };

  const badgeLabel =
    cluster.clusterType === "state"
      ? `${cluster.stateName} State Guide`
      : cluster.clusterType === "origin_city"
      ? `Departures from ${cluster.cityName}`
      : `${cluster.destinationName} · ${cluster.cityName}`;

  const relatedOriginClusters = (group?.originCityClusters || []).filter(
    (c) => c.clusterSlug !== cluster.clusterSlug
  );
  const relatedDestClusters = (group?.destinationCityClusters || []).filter(
    (c) => c.clusterSlug !== cluster.clusterSlug
  );

  const whatsappClusterUrl = `https://wa.me/919876543210?text=${encodeURIComponent(
    `Hello TourTripHolidays, I would like to enquire about ${cluster.title}.`
  )}`;

  const isLocalDestinationCity =
    !cluster.cityName ||
    ["srinagar", "jammu", "gulmarg", "sonamarg", "pahalgam", "doodhpathri", "bhubaneswar", "puri", "konark", "jaipur", "jodhpur", "udaipur", "munnar", "alleppey", "kochi", "shimla", "manali", "shillong", "guwahati"].includes(
      cluster.cityName.toLowerCase()
    );
  const mapQuery = encodeURIComponent(
    cluster.clusterType === "origin_city" && !isLocalDestinationCity
      ? `${cluster.destinationName}, ${cluster.stateName}, India`
      : `${locationLabel}, ${cluster.stateName}, India`
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] pb-24 md:pb-0 font-sans text-[#172B4D]">
      {/* 1. Centered Hero Section */}
      <header className="relative w-full bg-[#082B50] overflow-hidden">
        {cluster.heroImage && (
          <Image
            src={cluster.heroImage}
            alt={`${cluster.title} - TourTripHolidays`}
            fill
            priority
            unoptimized
            className="object-cover object-center"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#082B50]/85 via-[#082B50]/75 to-[#082B50]/90"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-12 sm:pt-7 sm:pb-16 text-center">
          <div className="mb-4 drop-shadow-sm">
            <Breadcrumbs
              items={breadcrumbItems}
              variant="dark"
              includeSchema={false}
            />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F15A24] text-white text-[11px] font-bold uppercase tracking-widest mb-3 shadow-xs">
            <MapPin className="w-3.5 h-3.5" />
            <span>{badgeLabel}</span>
          </span>

          <h1 className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-black text-white leading-[1.16] tracking-tight drop-shadow-md">
            {cluster.title}
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm text-white font-medium drop-shadow-sm">
            {cluster.tours.length}{" "}
            {cluster.tours.length === 1
              ? "Verified Tour Package"
              : "Verified Tour Packages"}
            {cluster.travelInfo.suggested_duration
              ? ` · ${cluster.travelInfo.suggested_duration}`
              : ""}
            {" · Private Transfers & Verified Stays"}
          </p>

          {cluster.intro && (
            <div className="mt-5 max-w-3xl mx-auto rounded-2xl bg-[#082B50]/55 backdrop-blur-md border border-white/20 px-5 py-4 sm:px-7 sm:py-5 text-xs sm:text-sm text-white leading-relaxed shadow-sm">
              {cluster.intro}
            </div>
          )}

          {/* Primary 3-Button CTA Row */}
          <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openEnquiryForCluster("Cluster Hero CTA")}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F15A24] hover:bg-[#d94815] text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-[0.98] cursor-pointer"
            >
              <span>Get Free Custom Quote</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={whatsappClusterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-[0.98]"
            >
              <FaWhatsapp className="w-4 h-4" />
              <span>WhatsApp Us</span>
            </a>

            <Link
              href={`/packages?search=${encodeURIComponent(
                cluster.destinationSlug
              )}`}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-semibold transition-all active:scale-[0.98]"
            >
              <span>All {cluster.destinationName} Packages</span>
            </Link>
          </div>

          {/* Trust Indicators Strip */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] sm:text-xs text-slate-200 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#F15A24]" />
              <span>
                {cluster.tours.length} Handcrafted{" "}
                {cluster.tours.length === 1 ? "Itinerary" : "Itineraries"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F15A24]" />
              <span>Best Price Guarantee</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-[#F15A24]" />
              <span>24/7 On-Trip Support</span>
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full space-y-12 sm:space-y-14">
        {/* 2. Tour Packages Grid */}
        <section aria-label={`${cluster.title} Packages`}>
          <SectionHeading
            eyebrow="Curated Packages"
            title={`Available ${cluster.destinationName} Packages ${
              cluster.clusterType === "origin_city" && cluster.cityName
                ? `from ${cluster.cityName}`
                : cluster.clusterType === "destination_city" && cluster.cityName
                ? `Covering ${cluster.cityName}`
                : `in ${cluster.stateName}`
            }`}
            subtitle={`Showing ${cluster.tours.length} verified ${
              cluster.tours.length === 1 ? "itinerary" : "itineraries"
            } with transparent pricing and customizable stays.`}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cluster.tours.map((tour) => {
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
                        {cluster.destinationName}
                      </div>
                    )}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full bg-[#082B50]/90 text-white text-[11px] font-bold shadow-xs">
                        {tour.nights}N / {tour.days}D
                      </span>
                      {tour.category && (
                        <span className="px-2.5 py-1 rounded-full bg-[#F15A24] text-white text-[11px] font-bold shadow-xs">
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

                      {tour.pickup_location && (
                        <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
                          <Navigation className="w-3.5 h-3.5 text-[#F15A24] shrink-0" />
                          <span className="truncate">
                            Pickup: {tour.pickup_location}
                          </span>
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
                          onClick={() => openEnquiryForTour(tour)}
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
        </section>

        {/* 3. Mid-Page Dark Navy Rounded CTA Banner */}
        <CtaBanner
          eyebrow="Tailored Planning"
          title={`Planning Your Customized ${locationLabel} Trip?`}
          subtitle="Share your preferred travel dates, hotel category, and group size for a personalized tour quote from our destination experts."
          onOpenQuote={() => openEnquiryForCluster("Cluster Mid CTA")}
          whatsappUrl={whatsappClusterUrl}
        />

        {/* 4. Complete Travel Guide Cards (Brand Orange Top Border + Dark Navy Icon Badge) */}
        <section aria-label={`${locationLabel} Travel Guide`} className="space-y-6">
          <SectionHeading
            eyebrow="Travel Guide"
            title={`Complete ${locationLabel} Travel Information`}
            subtitle={`Essential trip facts, highlights, pickup schedules, and package comparisons compiled from our ${cluster.destinationName} itineraries.`}
          />

          {/* Card 1: Overview */}
          <GuideCard
            icon={<Info className="w-4 h-4" />}
            title={`About ${locationLabel} Tour Packages`}
            subtitle={`Verified itinerary overview for ${cluster.destinationName}`}
          >
            {cluster.intro && (
              <div className="bg-[#EAF6FC]/70 border-l-4 border-[#F15A24] rounded-r-xl p-4 text-xs sm:text-sm text-[#172B4D] leading-relaxed mb-4">
                {cluster.intro}
              </div>
            )}
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Explore {locationLabel} with curated {cluster.destinationName} tour
              packages designed for families, couples, and group travelers. Every
              itinerary includes comfortable accommodations, private transfers,
              and dedicated on-trip assistance so you can travel without hassle.
            </p>
          </GuideCard>

          {/* Card 2: Quick Travel Facts (3-Column Grid) */}
          <GuideCard
            icon={<Calendar className="w-4 h-4" />}
            title="Quick Travel Facts"
            subtitle="Key planning details at a glance"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-[#F5F8FC] border border-[#DCEAF3] p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Suggested Duration
                </span>
                <p className="text-sm font-extrabold text-[#082B50] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#F15A24] shrink-0" />
                  <span>
                    {cluster.travelInfo.suggested_duration || "4 to 7 Days"}
                  </span>
                </p>
              </div>
              <div className="rounded-xl bg-[#F5F8FC] border border-[#DCEAF3] p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Best Time to Visit
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#082B50] leading-snug">
                  {cluster.travelInfo.best_time ||
                    "March to October & Winter Snow Season"}
                </p>
              </div>
              <div className="rounded-xl bg-[#F5F8FC] border border-[#DCEAF3] p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Available Packages
                </span>
                <p className="text-sm font-extrabold text-[#082B50]">
                  {cluster.tours.length}{" "}
                  {cluster.tours.length === 1
                    ? "Verified Package"
                    : "Verified Packages"}
                </p>
              </div>
            </div>
          </GuideCard>

          {/* Card 3: Places & Attractions Covered */}
          {cluster.travelInfo.places_covered &&
            cluster.travelInfo.places_covered.length > 0 && (
              <GuideCard
                icon={<MapPin className="w-4 h-4" />}
                title={`Places & Cities Covered in ${locationLabel}`}
                subtitle="Popular sightseeing stops included across these tours"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {cluster.travelInfo.places_covered.map((place) => (
                    <div
                      key={place}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#EAF6FC]/60 border border-[#DCEAF3] text-xs sm:text-sm font-semibold text-[#082B50]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#F15A24] shrink-0" />
                      <span>{place}</span>
                    </div>
                  ))}
                </div>
              </GuideCard>
            )}

          {/* Card 4: Package Comparison Table */}
          <GuideCard
            icon={<ListChecks className="w-4 h-4" />}
            title="Quick Package Comparison"
            subtitle="Compare duration, category, pickup, and starting price"
          >
            <div
              tabIndex={0}
              role="region"
              aria-label="Quick Package Comparison"
              className="overflow-x-auto rounded-xl border border-[#DCEAF3] focus:outline-none focus:ring-2 focus:ring-[#F15A24]/40"
            >
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead className="bg-[#EAF6FC] text-[#082B50]">
                  <tr>
                    <th className="px-4 py-3 font-bold border-b border-[#DCEAF3]">
                      Package Name
                    </th>
                    <th className="px-4 py-3 font-bold border-b border-[#DCEAF3]">
                      Duration
                    </th>
                    <th className="px-4 py-3 font-bold border-b border-[#DCEAF3]">
                      Category
                    </th>
                    <th className="px-4 py-3 font-bold border-b border-[#DCEAF3]">
                      Pickup
                    </th>
                    <th className="px-4 py-3 font-bold border-b border-[#DCEAF3]">
                      Starting Price
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cluster.tours.map((t, idx) => {
                    const p = t.discounted_price || t.price || 0;
                    return (
                      <tr
                        key={t.id}
                        className={idx % 2 === 1 ? "bg-[#F5F8FC]" : "bg-white"}
                      >
                        <td className="px-4 py-3 border-t border-[#E5EAF1] font-semibold text-[#082B50]">
                          <Link
                            href={`/tours/${t.slug}`}
                            className="hover:text-[#F15A24] transition-colors"
                          >
                            {t.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3 border-t border-[#E5EAF1] whitespace-nowrap">
                          {t.nights}N / {t.days}D
                        </td>
                        <td className="px-4 py-3 border-t border-[#E5EAF1]">
                          {t.category}
                        </td>
                        <td className="px-4 py-3 border-t border-[#E5EAF1]">
                          {t.pickup_location || "Customizable"}
                        </td>
                        <td className="px-4 py-3 border-t border-[#E5EAF1] font-bold text-[#082B50] whitespace-nowrap">
                          {p > 0 ? formatCurrency(p) : "Custom Quote"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </GuideCard>

          {/* 2-Column Grid Row: Highlights & Pickup Points */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {cluster.travelInfo.highlights &&
              cluster.travelInfo.highlights.length > 0 && (
                <GuideCard
                  icon={<Sparkles className="w-4 h-4" />}
                  title="Key Package Highlights"
                  subtitle="Top experiences included across these itineraries"
                >
                  <ul className="space-y-2.5">
                    {cluster.travelInfo.highlights.slice(0, 6).map((hl, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-[#172B4D]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#F15A24] shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </GuideCard>
              )}

            {(cluster.travelInfo.pickup_points?.length ||
              cluster.travelInfo.how_to_reach) && (
              <GuideCard
                icon={<Navigation className="w-4 h-4" />}
                title="Verified Pickup & Connectivity"
                subtitle="Convenient arrival and departure points"
              >
                {cluster.travelInfo.pickup_points &&
                  cluster.travelInfo.pickup_points.length > 0 && (
                    <ul className="space-y-2.5 mb-4">
                      {cluster.travelInfo.pickup_points.map((pt) => (
                        <li
                          key={pt}
                          className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700"
                        >
                          <MapPin className="w-4 h-4 text-[#F15A24] shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                {cluster.travelInfo.how_to_reach && (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-3 border-t border-[#E5EAF1]">
                    {cluster.travelInfo.how_to_reach}
                  </p>
                )}
              </GuideCard>
            )}
          </div>

          {/* Card: Travel Planning Tips */}
          {cluster.travelInfo.tips && cluster.travelInfo.tips.length > 0 && (
            <GuideCard
              icon={<ShieldCheck className="w-4 h-4" />}
              title="Travel Planning Tips"
              subtitle={`Helpful advice before you visit ${locationLabel}`}
            >
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cluster.travelInfo.tips.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 bg-[#F5F8FC] border border-[#DCEAF3] rounded-xl p-3.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#F15A24] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </GuideCard>
          )}
        </section>

        {/* 5. Centered FAQ Accordion */}
        {cluster.faqs.length > 0 && (
          <section aria-labelledby="cluster-faq-heading">
            <SectionHeading
              eyebrow="Travel FAQs"
              title={`Frequently Asked Questions — ${locationLabel}`}
              subtitle="Answers verified against our published itineraries and pickup schedules."
            />
            <div className="max-w-3xl mx-auto bg-white border border-[#DCEAF3] rounded-2xl shadow-xs divide-y divide-[#E5EAF1] overflow-hidden">
              {cluster.faqs.map((item, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group transition-colors"
                >
                  <summary className="list-none cursor-pointer px-5 sm:px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F5F8FC]/70 transition-colors select-none">
                    <h3 className="font-bold text-[#082B50] text-sm sm:text-base leading-snug text-left">
                      {item.question}
                    </h3>
                    <span className="w-7 h-7 rounded-full bg-[#EAF6FC] text-[#082B50] group-open:bg-[#F15A24] group-open:text-white group-open:rotate-180 flex items-center justify-center shrink-0 transition-all duration-200">
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </summary>
                  <div className="px-5 sm:px-6 pb-4 pt-2 text-slate-600 text-xs sm:text-sm leading-relaxed bg-[#F8FAFC]/60 border-t border-[#E5EAF1]">
                    <p>{item.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* 6. Bottom Dark Navy Rounded CTA Banner */}
        <CtaBanner
          eyebrow="24/7 Expert Assistance"
          title={`Ready to Book Your ${locationLabel} Holiday?`}
          subtitle="Speak with our travel specialists on WhatsApp or request a tailored itinerary with verified hotels and private cab transfers."
          onOpenQuote={() => openEnquiryForCluster("Cluster Bottom CTA")}
          whatsappUrl={whatsappClusterUrl}
        />

        {/* 7. Related State & City Cluster Links */}
        {(group?.stateCluster ||
          relatedOriginClusters.length > 0 ||
          relatedDestClusters.length > 0) && (
          <section className="bg-white rounded-2xl border border-[#DCEAF3] p-6 sm:p-8 shadow-xs space-y-5">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#082B50] font-display">
                Explore More {cluster.destinationName} Tour Packages
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Navigate between verified regional hubs and nearby destinations.
              </p>
            </div>

            {group?.stateCluster &&
              group.stateCluster.clusterSlug !== cluster.clusterSlug && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Parent State Guide
                  </p>
                  <Link
                    href={group.stateCluster.urlPath}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#082B50] hover:bg-[#123F68] text-white text-xs font-bold transition-colors"
                  >
                    <span>{group.stateCluster.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

            {relatedOriginClusters.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Other Verified Departure Cities
                </p>
                <div className="flex flex-wrap gap-2">
                  {relatedOriginClusters.map((oc) => (
                    <Link
                      key={oc.id}
                      href={oc.urlPath}
                      className="px-3.5 py-1.5 rounded-full bg-[#F5F8FC] border border-[#DCEAF3] hover:border-[#F15A24] text-xs font-semibold text-[#082B50] hover:text-[#F15A24] transition-colors"
                    >
                      From {oc.cityName} ({oc.tours.length})
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {relatedDestClusters.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Cities &amp; Places in {cluster.destinationName}
                </p>
                <div className="flex flex-wrap gap-2">
                  {relatedDestClusters.map((dc) => (
                    <Link
                      key={dc.id}
                      href={dc.urlPath}
                      className="px-3.5 py-1.5 rounded-full bg-[#EAF6FC]/70 border border-[#DCEAF3] hover:border-[#F15A24] text-xs font-semibold text-[#082B50] hover:text-[#F15A24] transition-colors"
                    >
                      {dc.cityName} ({dc.tours.length})
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* 7B. Regional & State-Wise Internal Backlinks */}
        <DestinationInternalLinks
          destinationSlug={cluster.destinationSlug}
          destinationName={cluster.destinationName}
          currentSlug={cluster.clusterSlug}
        />

        {/* 8. Location & Map Card */}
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
                  Corporate Office
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {SITE_CONFIG.address.display}
                  <br />
                  Serving {locationLabel}, {cluster.stateName}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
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
                  title={`${locationLabel} Map`}
                  src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=10&ie=UTF8&iwloc=&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0 block"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 9. Bottom Editorial Travel Summary */}
        <section
          aria-label={`${locationLabel} Travel Overview`}
          className="max-w-5xl mx-auto pt-2 space-y-5 text-xs sm:text-sm text-slate-600 leading-relaxed"
        >
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#082B50] mb-1.5">
              Why Book {cluster.title} with TourTripHolidays?
            </h2>
            <p>
              TourTripHolidays offers thoughtfully crafted {locationLabel} tour
              packages backed by verified hotel partners, experienced local
              drivers, and transparent pricing with zero hidden charges. Whether
              you are planning a family vacation, honeymoon, or group getaway,
              every itinerary can be customized to match your travel dates and
              budget.
            </p>
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#082B50] mb-1">
              Customizable Itineraries &amp; End-to-End Support
            </h3>
            <p>
              From airport or railway station pickups to curated sightseeing and
              comfortable accommodations in {cluster.stateName}, our team handles
              all logistics so you can focus on enjoying your trip. Reach out
              via WhatsApp or our enquiry form for an instant custom quote.
            </p>
          </div>
        </section>
      </main>

      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDestination={selectedTourName}
        packageInfo={selectedPackageInfo}
      />

      <MobileBottomBar
        onOpenEnquiry={() => openEnquiryForCluster("Cluster Mobile Bar")}
      />
    </div>
  );
}
