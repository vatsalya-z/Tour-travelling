import React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { KASHMIR_INTERNAL_LINK_SECTIONS } from "@/data/seo/kashmirInternalLinks";
import { getInternalLinkSectionsForDestination } from "@/data/seo/destinationInternalLinks";

interface DestinationInternalLinksProps {
  destinationSlug: string;
  destinationName: string;
  currentSlug?: string;
  className?: string;
}

/**
 * Renders the categorized regional & state-wise internal backlink directory
 * for any destination. Uses a compact native-accordion + touch-chip layout on mobile
 * and the classic pipe-separated directory layout on desktop, keeping all <a> links in the DOM.
 */
export default function DestinationInternalLinks({
  destinationSlug,
  destinationName,
  currentSlug,
  className = "",
}: DestinationInternalLinksProps) {
  const sections =
    destinationSlug === "kashmir"
      ? KASHMIR_INTERNAL_LINK_SECTIONS
      : getInternalLinkSectionsForDestination(destinationSlug, destinationName);

  return (
    <section
      aria-label={`${destinationName} Tour Packages by City and State`}
      className={`rounded-2xl bg-white border border-[#DCEAF3] p-4 sm:p-8 shadow-xs ${className}`}
    >
      {/* Mobile-Native Collapsible Regional Drawers (< sm) */}
      <div className="sm:hidden divide-y divide-[#E5EAF1] -my-1">
        {sections.map((section, sectionIdx) => {
          const hasActiveChild =
            Boolean(currentSlug) &&
            section.items.some(
              (item) => item.slug.toLowerCase() === currentSlug?.toLowerCase()
            );

          return (
            <details
              key={section.id}
              open={hasActiveChild || sectionIdx === 0}
              className="group py-2.5"
            >
              <summary className="list-none cursor-pointer flex items-center justify-between gap-3 min-h-[44px] py-1 select-none active:opacity-80">
                <span className="text-sm font-bold text-[#082B50] leading-snug">
                  {section.heading}
                </span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] font-bold text-[#082B50] bg-[#EAF6FC] px-2 py-0.5 rounded-full">
                    {section.items.length}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-[#F5F8FC] text-[#082B50] group-open:bg-[#F15A24] group-open:text-white group-open:rotate-180 flex items-center justify-center transition-all duration-200">
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  </span>
                </span>
              </summary>

              <nav aria-label={section.heading} className="pt-2.5 pb-1">
                <div className="flex flex-wrap gap-2">
                  {section.items.map((item) => {
                    const isCurrent =
                      Boolean(currentSlug) &&
                      currentSlug?.toLowerCase() === item.slug.toLowerCase();

                    return (
                      <Link
                        key={item.slug}
                        href={item.href}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`inline-flex items-center min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all active:scale-[0.97] ${
                          isCurrent
                            ? "bg-[#F15A24] border-[#F15A24] text-white shadow-xs"
                            : "bg-[#F8FAFC] border-[#DCEAF3] text-[#082B50] hover:border-[#F15A24] hover:text-[#F15A24]"
                        }`}
                      >
                        {item.anchorText}
                      </Link>
                    );
                  })}
                </div>
              </nav>
            </details>
          );
        })}
      </div>

      {/* Desktop Pipe-Separated Directory (>= sm) */}
      <div className="hidden sm:block space-y-6">
        {sections.map((section) => (
          <div key={section.id}>
            <h2 className="text-[15px] font-bold text-[#082B50] mb-2">
              {section.heading}
            </h2>
            <nav aria-label={section.heading}>
              <div className="flex flex-wrap items-center gap-y-1 text-[13px] leading-relaxed text-slate-600">
                {section.items.map((item, idx) => {
                  const isCurrent =
                    Boolean(currentSlug) &&
                    currentSlug?.toLowerCase() === item.slug.toLowerCase();

                  return (
                    <React.Fragment key={item.slug}>
                      {idx > 0 && (
                        <span
                          aria-hidden="true"
                          className="mx-2 text-slate-300 select-none"
                        >
                          |
                        </span>
                      )}
                      <Link
                        href={item.href}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`transition-colors hover:text-[#F15A24] hover:underline py-0.5 ${
                          isCurrent
                            ? "font-semibold text-[#F15A24]"
                            : "text-slate-600"
                        }`}
                      >
                        {item.anchorText}
                      </Link>
                    </React.Fragment>
                  );
                })}
              </div>
            </nav>
          </div>
        ))}
      </div>
    </section>
  );
}
