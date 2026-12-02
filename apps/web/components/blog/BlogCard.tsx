"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { FileText, ArrowRight, Clock } from "lucide-react";
import { Blog } from "@/types/blog";

interface BlogCardProps {
  blog: Blog;
}

export default function BlogCard({ blog }: BlogCardProps) {
  const articleHref = `/blog/${blog.slug}`;

  return (
    <article className="bg-white rounded-2xl overflow-hidden border border-[#DCEAF3] shadow-xs hover:border-[#F15A24]/50 hover:shadow-xl active:scale-[0.99] transition-all duration-300 flex flex-col group h-full select-none">
      {/* Featured Image with Natural Aspect Ratio */}
      <Link
        href={articleHref}
        aria-label={`Read travel guide: ${blog.title}`}
        className="relative w-full aspect-[16/10] bg-slate-100 overflow-hidden block flex-shrink-0"
      >
        {blog.featured_image ? (
          <Image
            src={blog.featured_image}
            alt={blog.image_alt || `${blog.title} - TourTripHolidays Travel Guide`}
            fill
            unoptimized={
              blog.featured_image.startsWith("http") &&
              !blog.featured_image.includes("supabase.co") &&
              !blog.featured_image.includes("unsplash.com")
            }
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-center w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#EAF6FC] text-[#082B50]">
            <FileText className="w-8 h-8 sm:w-10 sm:h-10 text-[#F15A24] mb-1 opacity-70" />
            <span className="text-[10px] sm:text-xs font-bold">TourTripHolidays</span>
          </div>
        )}

        {/* Category Badge Floating on Image */}
        {blog.category && (
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#082B50] text-[10px] sm:text-[11px] font-bold border border-white/60 shadow-xs flex items-center gap-1.5 max-w-[85%]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F15A24] shrink-0" />
            <span className="truncate">{blog.category}</span>
          </div>
        )}

        {/* Read Time / Guide Pill */}
        <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-[#082B50]/80 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1 shadow-xs">
          <Clock className="w-3 h-3 text-[#F15A24]" />
          <span>{Math.max(3, Math.ceil((blog.content || "").split(/\s+/).length / 200))} min</span>
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base md:text-lg font-bold sm:font-extrabold text-[#082B50] group-hover:text-[#F15A24] transition-colors leading-snug line-clamp-2 min-h-[40px] sm:min-h-[48px]">
            <Link href={articleHref}>{blog.title}</Link>
          </h3>

          {blog.excerpt && (
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500 line-clamp-2 leading-relaxed font-normal">
              {blog.excerpt}
            </p>
          )}
        </div>

        {/* Read Story CTA */}
        <div className="pt-3 border-t border-[#E5EAF1] flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-medium">
            {blog.author_name ? `By ${blog.author_name}` : "Travel Inspiration"}
          </span>

          <Link
            href={articleHref}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#F15A24] hover:text-[#d94815] transition-colors group/btn py-1"
          >
            <span>Read Guide</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
}
