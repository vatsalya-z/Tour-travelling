import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Compass, ArrowRight, Home, BookOpen } from "lucide-react";
import TopBar from "@/components/shared/TopBar";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";

export const metadata: Metadata = {
  title: "Page Not Found | TourTripHolidays",
  description: "The page you are looking for does not exist. Explore domestic India tour packages, destination guides, and custom travel plans on TourTripHolidays.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-[#10264A]">
      <TopBar />
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-16 sm:py-24 bg-[#F8FAFC]">
        <div className="max-w-xl w-full bg-white rounded-3xl border border-[#E5EAF1] p-8 sm:p-12 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-[#EAF6FC] border border-[#DCEAF3] text-[#F15A24] flex items-center justify-center mx-auto mb-5">
            <Compass className="w-8 h-8" />
          </div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#F15A24]">
            Error 404
          </span>
          <h1 className="mt-2 text-2xl sm:text-4xl font-black text-[#082B50] tracking-tight">
            Destination Page Not Found
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            The link you followed may have moved or is no longer available. Explore our handcrafted domestic India tour packages or return to the homepage.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/packages"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F15A24] hover:bg-[#d94815] text-white text-sm font-bold transition-colors shadow-xs"
            >
              <span>Browse Tour Packages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#082B50] hover:bg-[#123F68] text-white text-sm font-bold transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
          </div>

          <div className="mt-6 pt-6 border-t border-[#E5EAF1] flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-500">
            <Link href="/packages?search=kashmir" className="hover:text-[#F15A24] transition-colors">
              Kashmir Tours
            </Link>
            <span>•</span>
            <Link href="/packages?search=odisha" className="hover:text-[#F15A24] transition-colors">
              Odisha Tours
            </Link>
            <span>•</span>
            <Link href="/packages?search=rajasthan" className="hover:text-[#F15A24] transition-colors">
              Rajasthan Tours
            </Link>
            <span>•</span>
            <Link href="/blog" className="inline-flex items-center gap-1 hover:text-[#F15A24] transition-colors">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Travel Blog</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
