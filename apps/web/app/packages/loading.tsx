import React from "react";

export default function PackagesLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      {/* 1. HERO SKELETON (Full-width edge-to-edge matching Section 02) */}
      <section className="relative w-full bg-[#082B50] text-white py-12 sm:py-16 md:py-20 px-4 sm:px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="w-28 h-6 rounded-full bg-white/20 skeleton-shimmer" />
          <div className="w-3/4 max-w-lg h-9 sm:h-12 rounded-xl bg-white/20 skeleton-shimmer" />
          <div className="w-1/2 max-w-md h-4 rounded-lg bg-white/15 skeleton-shimmer" />
          
          {/* Destination tabs skeleton */}
          <div className="pt-4 flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-24 sm:w-28 h-8 rounded-full bg-white/20 skeleton-shimmer" />
            ))}
          </div>
        </div>
      </section>

      {/* 2. MAIN LISTING SKELETON (Left Filter Sidebar + 4-Column Grid) */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar Filter Skeleton (Desktop) */}
          <aside className="hidden lg:block lg:col-span-3 space-y-6">
            <div className="p-5 rounded-2xl border border-[#E5EAF1] bg-white space-y-5">
              <div className="flex justify-between items-center pb-3 border-b border-[#E5EAF1]">
                <div className="w-20 h-5 rounded bg-slate-200 skeleton-shimmer" />
                <div className="w-12 h-4 rounded bg-slate-200 skeleton-shimmer" />
              </div>

              {/* Destination Filter Skeletons */}
              <div className="space-y-3">
                <div className="w-24 h-4 rounded bg-slate-200 skeleton-shimmer" />
                <div className="space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex justify-between items-center py-1">
                      <div className="w-28 h-4 rounded bg-slate-100 skeleton-shimmer" />
                      <div className="w-6 h-4 rounded-full bg-slate-100 skeleton-shimmer" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Duration Filter Skeletons */}
              <div className="space-y-3 pt-3 border-t border-[#E5EAF1]">
                <div className="w-20 h-4 rounded bg-slate-200 skeleton-shimmer" />
                <div className="space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-2.5 py-1">
                      <div className="w-4 h-4 rounded bg-slate-200 skeleton-shimmer" />
                      <div className="w-24 h-4 rounded bg-slate-100 skeleton-shimmer" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Range Skeleton */}
              <div className="space-y-3 pt-3 border-t border-[#E5EAF1]">
                <div className="w-20 h-4 rounded bg-slate-200 skeleton-shimmer" />
                <div className="w-full h-3 rounded-full bg-slate-200 skeleton-shimmer" />
                <div className="flex justify-between">
                  <div className="w-16 h-3 rounded bg-slate-100 skeleton-shimmer" />
                  <div className="w-16 h-3 rounded bg-slate-100 skeleton-shimmer" />
                </div>
              </div>
            </div>
          </aside>

          {/* Right Main Package Listing Area */}
          <section className="lg:col-span-9 space-y-6">
            {/* Header Control Toolbar Skeleton */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-[#E5EAF1]">
              <div className="flex items-center gap-2">
                <div className="w-32 h-6 rounded bg-slate-200 skeleton-shimmer" />
                <div className="w-16 h-5 rounded-full bg-slate-100 skeleton-shimmer" />
              </div>
              <div className="flex items-center gap-3">
                <div className="w-36 h-9 rounded-xl bg-slate-200 skeleton-shimmer" />
                <div className="w-20 h-9 rounded-xl bg-slate-100 skeleton-shimmer" />
              </div>
            </div>

            {/* 4-Column Responsive Grid Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 sm:gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <article
                  key={index}
                  className="bg-white rounded-2xl border border-[#E5EAF1] overflow-hidden shadow-xs flex flex-col"
                >
                  {/* Image Aspect Box Skeleton */}
                  <div className="relative aspect-[16/10] w-full bg-slate-200 skeleton-shimmer">
                    <div className="absolute top-3 left-3 w-16 h-5 rounded-full bg-slate-300/60 skeleton-shimmer" />
                    <div className="absolute top-3 right-3 w-20 h-5 rounded-full bg-slate-300/60 skeleton-shimmer" />
                  </div>

                  {/* Body Content Skeleton */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      {/* Meta Pills */}
                      <div className="flex gap-2">
                        <div className="w-14 h-5 rounded-md bg-slate-100 skeleton-shimmer" />
                        <div className="w-14 h-5 rounded-md bg-slate-100 skeleton-shimmer" />
                        <div className="w-14 h-5 rounded-md bg-slate-100 skeleton-shimmer" />
                      </div>

                      {/* Title Skeleton */}
                      <div className="w-full h-5 rounded-md bg-slate-200 skeleton-shimmer" />
                      <div className="w-3/5 h-4 rounded-md bg-slate-100 skeleton-shimmer" />
                    </div>

                    {/* Price and CTA Button */}
                    <div className="pt-3 border-t border-[#E5EAF1] space-y-2.5">
                      <div className="flex items-baseline justify-between">
                        <div className="space-y-1">
                          <div className="w-16 h-3 rounded bg-slate-100 skeleton-shimmer" />
                          <div className="w-24 h-5 rounded bg-slate-200 skeleton-shimmer" />
                        </div>
                      </div>
                      <div className="w-full h-10 rounded-xl bg-slate-200 skeleton-shimmer" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
