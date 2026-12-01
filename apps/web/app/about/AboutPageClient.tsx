"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import TopBar from "@/components/shared/TopBar";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import FloatingContact from "@/components/shared/FloatingContact";
import MobileBottomBar from "@/components/shared/MobileBottomBar";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import RelatedPages from "@/components/seo/RelatedPages";
import { HUB_INTERNAL_LINKS } from "@/data/seo/internalLinkMap";

import { AboutPageContent } from "@/types/about";
import AboutHero from "./components/AboutHero";
import WhoWeAre from "./components/WhoWeAre";
import MissionVision from "./components/MissionVision";
import WhyChooseUs from "./components/WhyChooseUs";
import ExploreIndia from "./components/ExploreIndia";
import TravelApproach from "./components/TravelApproach";
import AboutFAQ from "./components/AboutFAQ";
import AboutCTA from "./components/AboutCTA";

const EnquiryModal = dynamic(() => import("@/components/shared/EnquiryModal"), {
  ssr: false,
});

interface AboutPageClientProps {
  initialContent: AboutPageContent;
}

export default function AboutPageClient({ initialContent }: AboutPageClientProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState("India");

  const handleOpenEnquiry = (destination?: string) => {
    if (destination) setSelectedDestination(destination);
    setModalOpen(true);
  };

  const content = initialContent;
  const relatedHubs = HUB_INTERNAL_LINKS.filter((item) => item.href !== "/about");

  return (
    <div className="min-h-screen flex flex-col bg-white pb-24 md:pb-0">
      <TopBar />
      <Header />
      <Breadcrumbs
        includeSchema={false}
        items={[
          { name: "Home", href: "/" },
          { name: "About Us", href: "/about" },
        ]}
      />

      <main className="flex-1">
        <AboutHero data={content.hero} />
        <WhoWeAre data={content.who_we_are} />
        <MissionVision data={content.mission_vision} />
        <WhyChooseUs data={content.why_choose_us} />
        <ExploreIndia data={content.explore_india} />
        <TravelApproach data={content.travel_approach} />
        <AboutFAQ data={content.faqs} />
        <RelatedPages
          heading="Explore Curated Domestic Tour Hubs"
          subheading="Browse handcrafted itineraries across India's most loved mountain, heritage, and coastal states."
          links={relatedHubs}
        />
        <AboutCTA data={content.cta} />
      </main>

      <Footer />
      <FloatingContact />
      <MobileBottomBar onOpenEnquiry={() => handleOpenEnquiry("Tour Packages")} />

      <EnquiryModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDestination={selectedDestination}
      />
    </div>
  );
}
