import React from "react";
import JsonLd from "./JsonLd";
import { buildFAQSchema, FAQEntry } from "@/lib/seo/schema";

interface FAQProps {
  badge?: string;
  heading: string;
  subheading?: string;
  items: readonly FAQEntry[];
  includeSchema?: boolean;
}

/**
 * Server-rendered Semantic AEO FAQ Accordion using native HTML <details>/<summary>.
 * Zero JavaScript overhead, 100% crawlable in initial HTML, accessible, and paired with FAQPage JSON-LD.
 */
export default function FAQ({
  badge = "FREQUENTLY ASKED QUESTIONS",
  heading,
  subheading,
  items,
  includeSchema = true,
}: FAQProps) {
  if (!items || items.length === 0) return null;

  const schema = includeSchema ? buildFAQSchema(items) : null;

  return (
    <section
      aria-labelledby="seo-faq-heading"
      className="py-12 sm:py-16 bg-white border-t border-[#DCEAF3]"
    >
      {schema && <JsonLd data={schema} />}
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-bold uppercase tracking-wider mb-3 border border-[#DCEAF3]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[#F15A24]"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <path d="M12 17h.01" />
            </svg>
            <span>{badge}</span>
          </div>
          <h2
            id="seo-faq-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#082B50] tracking-tight"
          >
            {heading}
          </h2>
          {subheading && (
            <p className="mt-2 text-sm sm:text-base text-slate-600 font-medium">
              {subheading}
            </p>
          )}
        </div>

        <div className="space-y-3.5">
          {items.map((item, idx) => (
            <details
              key={idx}
              open={idx === 0}
              className="group border border-[#DCEAF3] rounded-2xl bg-white shadow-xs overflow-hidden transition-all"
            >
              <summary className="list-none cursor-pointer px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 hover:bg-[#F5F8FC]/60 transition-colors select-none">
                <h3 className="font-bold text-[#082B50] text-sm sm:text-base md:text-lg leading-snug text-left">
                  {item.question}
                </h3>
                <span className="w-8 h-8 rounded-full bg-[#EAF6FC] text-[#082B50] group-open:bg-[#F15A24] group-open:text-white group-open:rotate-180 flex items-center justify-center shrink-0 transition-all duration-200">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="w-4 h-4"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </summary>
              <div className="px-5 sm:px-6 pb-5 pt-2 text-slate-600 text-sm sm:text-base leading-relaxed border-t border-slate-100">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
