import React from "react";
import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import { InternalLinkItem } from "@/data/seo/internalLinkMap";

interface RelatedArticlesProps {
  heading?: string;
  articles: InternalLinkItem[];
}

/**
 * Connects commercial tour & package pages to supporting informational travel guides.
 */
export default function RelatedArticles({
  heading = "Helpful Travel Guides & Destination Insights",
  articles,
}: RelatedArticlesProps) {
  if (!articles || articles.length === 0) return null;

  return (
    <section
      aria-label={heading}
      className="py-10 sm:py-12 bg-white border-t border-[#E5EAF1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EAF6FC] border border-[#DCEAF3] flex items-center justify-center text-[#F15A24]">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#082B50]">
              {heading}
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#F15A24] hover:text-[#d94815] transition-colors"
          >
            <span>View All Travel Guides</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {articles.map((article) => (
            <Link
              key={article.href}
              href={article.href}
              className="group p-4 sm:p-5 rounded-2xl border border-[#E5EAF1] hover:border-[#082B50]/30 bg-[#F8FAFC] hover:bg-white transition-all flex flex-col justify-between gap-2.5"
            >
              <div>
                {article.badge && (
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#F15A24] mb-1">
                    {article.badge}
                  </span>
                )}
                <h3 className="text-sm sm:text-base font-bold text-[#082B50] group-hover:text-[#F15A24] transition-colors leading-snug">
                  {article.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {article.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#082B50] group-hover:text-[#F15A24] transition-colors">
                <span>Read Travel Guide</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
