import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ArrowRight } from "lucide-react";
import TopBar from "@/components/shared/TopBar";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import FloatingContact from "@/components/shared/FloatingContact";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import JsonLd from "@/components/seo/JsonLd";
import { getPublishedDestinations } from "@/lib/destination-service";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema, buildWebPageSchema } from "@/lib/seo/schema";
import { SITE_CONFIG, STATIC_PAGE_METADATA } from "@/data/seo/pageMetadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: STATIC_PAGE_METADATA.destinations.title,
  useAbsoluteTitle: true,
  description: STATIC_PAGE_METADATA.destinations.description,
  path: STATIC_PAGE_METADATA.destinations.path,
  keywords: STATIC_PAGE_METADATA.destinations.keywords,
  ogImage: STATIC_PAGE_METADATA.destinations.ogImage,
  ogImageAlt: STATIC_PAGE_METADATA.destinations.ogImageAlt,
});

export default async function DestinationsListingPage() {
  const destinations = await getPublishedDestinations();

  const breadcrumbItems = [
    { name: "Home", href: "/" },
    { name: "Destinations", href: "/destinations" },
  ];

  const schemas = [
    buildWebPageSchema({
      type: "CollectionPage",
      title: STATIC_PAGE_METADATA.destinations.title,
      description: STATIC_PAGE_METADATA.destinations.description,
      path: "/destinations",
      image: STATIC_PAGE_METADATA.destinations.ogImage,
    }),
    buildBreadcrumbSchema(breadcrumbItems),
    destinations.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Explore Indian Holiday Destinations",
          numberOfItems: destinations.length,
          itemListElement: destinations.map((d, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: d.name,
            url: `${SITE_CONFIG.url}/destinations/${d.slug}`,
          })),
        }
      : null,
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <JsonLd data={schemas} />
      <TopBar />
      <Header />

      <header className="bg-[#082B50] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div className="mb-3">
            <Breadcrumbs items={breadcrumbItems} variant="dark" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight">
            Explore Indian Destinations
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-200 max-w-2xl mx-auto">
            Discover handpicked holiday regions, local attractions, and tailored
            tour packages across India.
          </p>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full">
        {destinations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#DCEAF3] p-12 text-center">
            <MapPin className="w-10 h-10 text-[#F15A24] mx-auto mb-3" />
            <h2 className="text-lg font-extrabold text-[#082B50]">
              No published destinations yet
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Explore all our tour packages across India in the meantime.
            </p>
            <Link
              href="/packages"
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F15A24] text-white text-xs sm:text-sm font-bold"
            >
              <span>Browse All Packages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <Link
                key={dest.id}
                href={`/destinations/${dest.slug}`}
                className="group bg-white rounded-2xl border border-[#DCEAF3] overflow-hidden shadow-xs hover:border-[#F15A24]/60 hover:shadow-lg transition-all flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                  <Image
                    src={dest.cover_image || "/images/destinations/kashmir.jpg"}
                    alt={dest.cover_image_alt || dest.name}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#082B50]/75 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#F15A24]">
                      {dest.state}
                    </span>
                    <h2 className="text-lg font-extrabold font-display leading-snug">
                      {dest.name}
                    </h2>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {dest.short_description ||
                      dest.description ||
                      `Explore ${dest.name} tour packages and travel guide.`}
                  </p>
                  <div className="mt-4 pt-3 border-t border-[#E5EAF1] flex items-center justify-between text-xs font-bold text-[#082B50] group-hover:text-[#F15A24] transition-colors">
                    <span>Explore Destination</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
      <FloatingContact />
    </div>
  );
}
