"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Compass, ArrowRight } from "lucide-react";
import { Blog } from "@/types/blog";
import { DEFAULT_BLOGS } from "@/lib/blog-default-data";

export default function BlogSection() {
  const [blogs, setBlogs] = useState<Blog[]>(DEFAULT_BLOGS);

  useEffect(() => {
    async function loadBlogs() {
      try {
        const res = await fetch("/api/blogs?limit=6", { cache: "no-store" });
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setBlogs(json.data.slice(0, 6));
        }
      } catch {
        // Keep DEFAULT_BLOGS on any error
      }
    }
    loadBlogs();
  }, []);

  return (
    <section className="py-12 sm:py-16 md:py-20 bg-white border-t border-[#DCEAF3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header - Centered for both mobile & desktop */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EAF6FC] text-[#082B50] text-xs font-bold uppercase tracking-wider mb-3 border border-[#DCEAF3]">
            <Compass className="w-3.5 h-3.5 text-[#F15A24]" />
            <span>TRAVEL STORIES & INSPIRATION</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#082B50] tracking-tight">
            Latest Travel <span className="text-[#F15A24]">Journals</span>
          </h2>
          <p className="mt-2 text-slate-600 text-sm sm:text-base font-medium max-w-2xl mx-auto">
            Authentic glimpses and inspiring destination highlights from across Incredible India.
          </p>
        </div>

        {/* 6 Blog Cards Grid: Direct Internal Links to /blog/[slug] */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 lg:gap-8">
          {blogs.map((blog) => (
            <article
              key={blog.id}
              className="bg-white rounded-xl sm:rounded-2xl overflow-hidden border border-[#DCEAF3] shadow-xs hover:border-[#F15A24]/50 hover:shadow-md transition-all duration-300 flex flex-col group select-none h-full"
            >
              <Link
                href={`/blog/${blog.slug}`}
                className="flex flex-col h-full"
                aria-label={`Read travel guide: ${blog.title}`}
              >
                {/* Realistic Photo */}
                <div className="relative w-full aspect-[16/9] bg-slate-100 overflow-hidden">
                  {blog.featured_image && (
                    <Image
                      src={blog.featured_image}
                      alt={blog.image_alt || blog.title}
                      fill
                      unoptimized={
                        blog.featured_image.startsWith("http") &&
                        !blog.featured_image.includes("supabase.co") &&
                        !blog.featured_image.includes("unsplash.com")
                      }
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-center w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  {blog.category && (
                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3.5 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#082B50] text-[10px] sm:text-xs font-bold border border-slate-200/80 shadow-xs max-w-[85%] truncate">
                      {blog.category}
                    </div>
                  )}
                </div>

                {/* Heading */}
                <div className="p-3 sm:p-5 md:p-6 flex-1 flex flex-col justify-center">
                  <h3 className="text-xs sm:text-base md:text-lg font-bold sm:font-extrabold text-[#082B50] group-hover:text-[#F15A24] transition-colors leading-snug line-clamp-3">
                    {blog.title}
                  </h3>
                </div>
              </Link>
            </article>
          ))}
        </div>

        {/* Explore All Blogs CTA */}
        <div className="mt-10 sm:mt-12 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#082B50] hover:bg-[#F15A24] active:scale-95 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all duration-300 group min-h-[46px] w-full sm:w-auto"
          >
            <span>Explore All Blogs</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
