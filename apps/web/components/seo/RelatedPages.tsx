import React from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { InternalLinkItem } from "@/data/seo/internalLinkMap";

interface RelatedPagesProps {
  heading?: string;
  subheading?: string;
  links: InternalLinkItem[];
}

/**
 * Silo-connecting Internal Links Section for Destinations, Tours & Core Hubs.
 */
export default function RelatedPages({
  heading = "Explore Popular India Travel Hubs",
  subheading = "Navigate directly to curated regional tour packages, cultural circuits, and planning resources.",
  links,
}: RelatedPagesProps) {
  if (!links || links.length === 0) return null;

  return (
    <section
      aria-label={heading}
      className="py-10 sm:py-14 bg-[#F8FAFC] border-t border-[#DCEAF3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F15A24] mb-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Quick Destination & Package Links</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#082B50] tracking-tight">
              {heading}
            </h2>
            {subheading && (
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
                {subheading}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {links.map((item) => (
            <Link
              key={item.href + item.title}
              href={item.href}
              className="group bg-white rounded-2xl border border-[#E5EAF1] hover:border-[#F15A24]/50 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3"
            >
              <div>
                {item.badge && (
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EAF6FC] text-[#082B50] text-[10px] font-bold uppercase tracking-wide border border-[#DCEAF3] mb-2">
                    {item.badge}
                  </span>
                )}
                <h3 className="text-sm sm:text-base font-extrabold text-[#082B50] group-hover:text-[#F15A24] transition-colors leading-snug">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F15A24] pt-2 border-t border-slate-100">
                <span>Explore Page</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
