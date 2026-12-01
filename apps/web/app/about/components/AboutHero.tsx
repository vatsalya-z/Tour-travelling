"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { AboutHeroSection } from "@/types/about";

interface AboutHeroProps {
  data: AboutHeroSection;
}

export default function AboutHero({ data }: AboutHeroProps) {
  // If user provided a highlight phrase, style it in orange
  const renderHeading = () => {
    if (!data.heading_highlight || !data.heading.includes(data.heading_highlight)) {
      return data.heading;
    }
    const parts = data.heading.split(data.heading_highlight);
    return (
      <>
        {parts[0]}
        <span className="text-[#F15A24]">{data.heading_highlight}</span>
        {parts[1]}
      </>
    );
  };

  return (
    <section className="relative w-full overflow-hidden bg-[#082B50] text-white">
      {/* Full-bleed Panoramic Background Image (Desktop & Mobile optimized) */}
      <div className="absolute inset-0 z-0 select-none overflow-hidden">
        {/* Desktop Image */}
        <div className="hidden sm:block relative w-full h-full">
          <Image
            src={data.desktop_image || "/images/about/about-hero-desktop.webp"}
            alt="Discover India with TourTripHolidays"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center w-full h-full select-none"
          />
        </div>

        {/* Mobile Image */}
        <div className="block sm:hidden relative w-full h-full">
          <Image
            src={data.mobile_image || "/images/about/about-hero-mobile.webp"}
            alt="Discover India with TourTripHolidays"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center w-full h-full select-none"
          />
        </div>

        {/* High-contrast translucent backdrop for maximum legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#082B50] via-[#082B50]/75 to-black/50" />
      </div>

      {/* Hero Content Container - Proportioned & Centered */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-24 lg:py-32 min-h-[340px] sm:min-h-[460px] lg:min-h-[520px] flex flex-col justify-center items-center text-center">
        {/* Small Label */}
        {data.small_label && (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-white text-[11px] sm:text-xs font-bold tracking-wider uppercase mb-4 sm:mb-5 border border-white/20 shadow-xs">
            <Compass className="w-3.5 h-3.5 text-[#F15A24]" />
            <span>{data.small_label}</span>
          </div>
        )}

        {/* Main Heading */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black font-display tracking-tight text-white leading-[1.15] w-full max-w-5xl">
          {renderHeading()}
        </h1>

        {/* Supporting Description */}
        {data.description && (
          <p className="mt-3.5 sm:mt-5 text-xs sm:text-base md:text-lg lg:text-xl text-slate-100 font-normal max-w-3xl mx-auto leading-relaxed">
            {data.description}
          </p>
        )}

        {/* Centered CTA Button */}
        <div className="mt-6 sm:mt-8 flex justify-center px-2 w-full sm:w-auto">
          <Link
            href={data.cta_link || "/packages"}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-[#F15A24] hover:bg-[#d94815] active:scale-95 text-white font-bold text-sm sm:text-base px-8 py-3.5 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 group cursor-pointer min-h-[48px]"
          >
            <span>{data.cta_text || "Explore Tour Packages"}</span>
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}

