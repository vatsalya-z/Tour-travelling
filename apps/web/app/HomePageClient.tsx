"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import TopBar from "@/components/shared/TopBar";
import Header from "@/components/shared/Header";
import HeroSection from "@/components/home/HeroSection";
import HomeSearchBar from "@/components/home/HomeSearchBar";
import BenefitsStrip from "@/components/home/BenefitsStrip";
import DestinationsSection from "@/components/home/DestinationsSection";
import PopularPackages from "@/components/home/PopularPackages";
import TravelInterests from "@/components/home/TravelInterests";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import BlogSection from "@/components/home/BlogSection";
import Testimonials from "@/components/home/Testimonials";
import CTASection from "@/components/home/CTASection";
import Newsletter from "@/components/home/Newsletter";
import Footer from "@/components/shared/Footer";
import FloatingContact from "@/components/shared/FloatingContact";
import MobileBottomBar from "@/components/shared/MobileBottomBar";
import { EnquiryPackageInfo } from "@/types/lead";
import { trackSeoConversion } from "@/lib/seo/analytics";
import { SearchCatalogIndex } from "@/lib/tour-search";

const EnquiryModal = dynamic(() => import("@/components/shared/EnquiryModal"), {
  ssr: false,
});

interface HomePageClientProps {
  faqSlot?: React.ReactNode;
  initialSearchCatalog?: SearchCatalogIndex;
}

export function HomePageClient({
  faqSlot,
  initialSearchCatalog,
}: HomePageClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState("Jammu & Kashmir");
  const [packageInfo, setPackageInfo] = useState<EnquiryPackageInfo | undefined>(undefined);

  const handleOpenEnquiry = (destinationOrInfo?: string | EnquiryPackageInfo) => {
    if (typeof destinationOrInfo === "string") {
      setSelectedDestination(destinationOrInfo);
      setPackageInfo({
        destinationName: destinationOrInfo,
        sourcePage: "Homepage",
        sourceCta: "General Enquiry CTA",
      });
      trackSeoConversion("open_enquiry_modal", {
        destination: destinationOrInfo,
        source_page: "/",
        source_cta: "General Enquiry CTA",
      });
    } else if (destinationOrInfo && typeof destinationOrInfo === "object") {
      const dest = destinationOrInfo.destinationName || destinationOrInfo.tourName || "Kashmir";
      setSelectedDestination(dest);
      setPackageInfo(destinationOrInfo);
      trackSeoConversion("open_enquiry_modal", {
        destination: dest,
        source_page: "/",
        source_cta: destinationOrInfo.sourceCta || "Homepage Card",
      });
    }
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white pb-20 md:pb-0">
      {/* Section A: Top Information Bar */}
      <TopBar />

      {/* Section B: Main Navigation Header */}
      <Header />

      <main className="flex-1">
        {/* Section C: Panoramic Hero Banner */}
        <HeroSection onOpenEnquiry={() => handleOpenEnquiry("Jammu & Kashmir")} />

        {/* Section C2: StayPattern-Inspired Responsive Tour & Destination Search Bar */}
        <HomeSearchBar initialCatalog={initialSearchCatalog} />

        {/* Section D: Service Benefits Strip */}
        <BenefitsStrip />

        {/* Section E: Explore India – All 28 States */}
        <DestinationsSection onSelectDestination={handleOpenEnquiry} />

        {/* Section F: Popular Tour Packages */}
        <PopularPackages />

        {/* Section G: Travel by Interest */}
        <TravelInterests onSelectInterest={handleOpenEnquiry} />

        {/* Section H: Why Choose TourTripHolidays? */}
        <WhyChooseUs />

        {/* Section H2: Travel Stories & Blogs */}
        <BlogSection />

        {/* Section I: Customer Testimonials */}
        <Testimonials />

        {/* Section I2: Server-Rendered Semantic AEO FAQs */}
        {faqSlot}

        {/* Section J: Call-To-Action Banner */}
        <CTASection onOpenEnquiry={() => handleOpenEnquiry("Custom Domestic Holiday")} />

        {/* Section K: Newsletter Section */}
        <Newsletter />
      </main>

      {/* Section L: Dark Navy Footer */}
      <Footer />

      {/* Interactive Free Travel Plan / Enquiry Modal */}
      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDestination={selectedDestination}
        packageInfo={packageInfo}
      />

      {/* Floating WhatsApp & Call Buttons (Desktop & Tablet) */}
      <FloatingContact />

      {/* Mobile Sticky Bottom Action Bar */}
      <MobileBottomBar onOpenEnquiry={() => handleOpenEnquiry("Custom Holiday")} />
    </div>
  );
}

export default HomePageClient;
