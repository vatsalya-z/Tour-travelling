"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, Compass } from "lucide-react";

interface HeroSectionProps {
  onOpenEnquiry?: () => void;
}

export default function HeroSection({ onOpenEnquiry }: HeroSectionProps) {
  return (
    <section className="relative w-full overflow-hidden bg-white">
      <div className="sr-only">
        <h1>Explore India with TourTripHolidays</h1>
        <p>Domestic Tour Packages for All 28 States of India</p>
      </div>

      <div className="hidden sm:block relative w-full aspect-[2170/725]">
        <Image
          src="/images/hero/hero-desktop.webp"
          alt="Explore India with TourTripHolidays - Domestic Tour Packages for All 28 States of India"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center w-full h-full select-none"
        />
        <div
          className="absolute z-20 cursor-pointer"
          style={{
            left: "9.9%",
            top: "75.8%",
            width: "18.5%",
            height: "10.4%",
          }}
        >
          {onOpenEnquiry ? (
            <button
              type="button"
              onClick={onOpenEnquiry}
              title="Plan Your Trip Today - Free Travel Consultation"
              aria-label="Plan Your Trip Today"
              className="w-full h-full rounded-full cursor-pointer focus:outline-none focus:ring-4 focus:ring-orange-400/70 group relative overflow-hidden"
            >
              <span className="absolute inset-0 rounded-full bg-white/0 group-hover:bg-white/20 transition-colors duration-200" />
              <span className="absolute inset-0 rounded-full ring-2 ring-white/0 group-hover:ring-white/80 transition-all duration-300 scale-95 group-hover:scale-100 shadow-md" />
            </button>
          ) : (
            <Link
              href="#packages"
              title="Plan Your Trip Today"
              aria-label="Plan Your Trip Today"
              className="block w-full h-full rounded-full focus:outline-none focus:ring-4 focus:ring-orange-400/70 group relative overflow-hidden"
            >

            </Link>
          )}
        </div>
      </div>

     
      <div className="block sm:hidden relative w-full h-[525px] xs:h-[540px] min-[480px]:h-[585px] overflow-hidden select-none">
        <Image
          src="/images/hero/hero-mobile.webp"
          alt="Explore India with TourTripHolidays - Scenic Kashmir Dal Lake and Snow-Capped Himalayas"
          fill
          priority
          sizes="(max-width: 640px) 100vw, 1px"
          className="object-cover object-[center_30%] w-full h-full transform scale-[1.01]"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#082B50]/40 via-[#082B50]/55 to-[#082B50]/75 pointer-events-none z-10" />

        <div className="relative z-20 h-full flex flex-col justify-center items-center text-center px-5 py-6 gap-4 xs:gap-5 text-white">
          <div className="animate-hero-fade flex justify-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 hover:bg-white/25 backdrop-blur-md text-white text-[10px] xs:text-[11px] font-bold uppercase tracking-wider border border-white/30 shadow-xs transition-colors">
              <Sparkles className="w-3.5 h-3.5 text-[#F15A24] shrink-0" />
              <span>Incredible India · All 28 States</span>
            </div>
          </div>

          <div className="w-full max-w-sm mx-auto">
            {/* Main Headline & Description */}
            <div className="animate-hero-delay-1 space-y-3 xs:space-y-3.5 text-center">
              <h2 className="text-[clamp(1.5rem,6vw,2rem)] font-black font-display text-white leading-[1.2] tracking-tight drop-shadow-md">
                Explore <span className="text-[#F15A24]">India</span>
                <span className="block text-[clamp(1rem,4.2vw,1.25rem)] font-bold text-slate-100 mt-1.5">
                  with TourTripHolidays
                </span>
              </h2>

              <p className="text-xs text-slate-100 font-medium leading-relaxed max-w-[305px] mx-auto drop-shadow-xs">
                Handcrafted domestic tour packages across 28 states. Scenic hill stations, serene lakes & regal heritage.
              </p>
            </div>

            <div className="animate-hero-delay-2 pt-5 w-full flex flex-col min-[340px]:flex-row justify-center gap-2.5">
              {/* Primary CTA Button */}
              {onOpenEnquiry ? (
                <button
                  type="button"
                  onClick={onOpenEnquiry}
                  title="Plan Your Trip Today - Free Travel Consultation"
                  aria-label="Plan Your Trip Today"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#F15A24] hover:bg-[#d94815] active:scale-[0.98] text-white text-xs font-bold shadow-lg shadow-orange-500/35 transition-all cursor-pointer border border-white/25 min-h-[40px]"
                >
                  <span>Plan Your Trip</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              ) : (
                <Link
                  href="#packages"
                  title="Plan Your Trip Today"
                  aria-label="Plan Your Trip Today"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#F15A24] hover:bg-[#d94815] active:scale-[0.98] text-white text-xs font-bold shadow-lg shadow-orange-500/35 transition-all cursor-pointer border border-white/25 min-h-[40px]"
                >
                  <span>Plan Your Trip</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </Link>
              )}

              {/* Secondary CTA Button */}
              <Link
                href="#packages"
                title="Explore Tour Packages"
                aria-label="Explore Tour Packages"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md active:scale-[0.98] text-white text-xs font-bold transition-all cursor-pointer border border-white/30 shadow-xs min-h-[40px]"
              >
                <Compass className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Explore Tours</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
