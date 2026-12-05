import React from "react";
import Link from "next/link";
import { KASHMIR_INTERNAL_LINK_SECTIONS } from "@/data/seo/kashmirInternalLinks";

interface KashmirInternalLinksProps {
  currentSlug?: string;
  className?: string;
}

/**
 * Renders the categorized Kashmir Tour Packages internal backlink directory
 * (North India, West & Central India, South India, East & North-East India, and By State)
 * using crawlable HTML anchor links separated by vertical dividers.
 */
export default function KashmirInternalLinks({
  currentSlug,
  className = "",
}: KashmirInternalLinksProps) {
  return (
    <section
      aria-label="Kashmir Tour Packages by City and State"
      className={`rounded-2xl bg-white border border-[#DCEAF3] p-6 sm:p-8 shadow-xs ${className}`}
    >
      <div className="space-y-6">
        {KASHMIR_INTERNAL_LINK_SECTIONS.map((section) => (
          <div key={section.id}>
            <h2 className="text-sm sm:text-[15px] font-bold text-[#082B50] mb-2">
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
