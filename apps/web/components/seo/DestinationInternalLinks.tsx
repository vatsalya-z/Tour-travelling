import React from "react";
import Link from "next/link";
import { KASHMIR_INTERNAL_LINK_SECTIONS } from "@/data/seo/kashmirInternalLinks";
import { getInternalLinkSectionsForDestination } from "@/data/seo/destinationInternalLinks";

interface DestinationInternalLinksProps {
  destinationSlug: string;
  destinationName: string;
  currentSlug?: string;
  className?: string;
}

/**
 * Renders the categorized internal backlink directory (by days, by destination,
 * and by region/state) in a clean, mobile-native pipe-separated layout matching
 * the reference design, using crawlable HTML anchor links.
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
      aria-label={`${destinationName} Tour Packages Directory`}
      className={`w-full text-left rounded-2xl bg-white border border-[#DCEAF3] p-4 sm:p-8 shadow-xs ${className}`}
    >
      <div className="space-y-4 sm:space-y-6">
        {sections.map((section) => (
          <div key={section.id}>
            <h2 className="text-[13px] sm:text-base font-bold text-[#082B50] mb-1.5 sm:mb-2 leading-snug text-left">
              {section.heading}
            </h2>
            <nav aria-label={section.heading}>
              <p className="text-[11px] leading-[1.7] sm:text-[13.5px] sm:leading-7 text-slate-600 text-left break-words">
                {section.items.map((item, idx) => {
                  const isCurrent =
                    Boolean(currentSlug) &&
                    currentSlug?.toLowerCase() === item.slug.toLowerCase();

                  return (
                    <React.Fragment key={item.slug}>
                      {idx > 0 && (
                        <span
                          aria-hidden="true"
                          className="mx-1.5 sm:mx-2 text-slate-300 select-none"
                        >
                          |
                        </span>
                      )}
                      <Link
                        href={item.href}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`inline transition-colors hover:text-[#F15A24] active:text-[#F15A24] hover:underline ${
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
              </p>
            </nav>
          </div>
        ))}
      </div>
    </section>
  );
}
