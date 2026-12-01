import React from "react";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import JsonLd from "./JsonLd";
import { BreadcrumbItem, buildBreadcrumbSchema } from "@/lib/seo/schema";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  variant?: "light" | "dark";
  includeSchema?: boolean;
  className?: string;
}

/**
 * Semantic Breadcrumb Navigation + Optional BreadcrumbList JSON-LD Schema.
 */
export default function Breadcrumbs({
  items,
  variant = "light",
  includeSchema = true,
  className = "",
}: BreadcrumbsProps) {
  if (!items || items.length === 0) return null;

  const isDark = variant === "dark";

  return (
    <>
      {includeSchema && <JsonLd data={buildBreadcrumbSchema(items)} />}
      <nav
        aria-label="Breadcrumb"
        className={`w-full ${
          isDark
            ? "text-slate-200"
            : "bg-white border-b border-[#E5EAF1] text-slate-600"
        } ${className}`}
      >
        <ol
          className={`flex items-center flex-wrap gap-1.5 text-xs sm:text-sm ${
            isDark ? "justify-center" : "max-w-7xl mx-auto px-4 sm:px-6 py-3"
          }`}
        >
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={`${item.href}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && (
                  <ChevronRight
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isDark ? "text-slate-400" : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  />
                )}
                {isLast ? (
                  <span
                    aria-current="page"
                    className={`font-semibold truncate max-w-[220px] sm:max-w-[360px] ${
                      isDark ? "text-[#F15A24]" : "text-[#082B50]"
                    }`}
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 font-medium transition-colors ${
                      isDark
                        ? "text-slate-200 hover:text-[#F15A24]"
                        : "text-slate-500 hover:text-[#F15A24]"
                    }`}
                  >
                    {idx === 0 && <Home className="w-3.5 h-3.5 text-[#F15A24] shrink-0" />}
                    <span>{item.name}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
