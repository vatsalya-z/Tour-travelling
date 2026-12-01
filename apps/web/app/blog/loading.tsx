import React from "react";

export default function BlogLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans pb-24">
      {/* 1. Blog Hero Banner Skeleton */}
      <section className="relative w-full min-h-[300px] sm:min-h-[440px] flex items-center justify-center py-12 sm:py-20 text-white bg-[#082B50] overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <div className="w-32 h-6 rounded-full bg-white/20 skeleton-shimmer mx-auto" />
          <div className="w-3/4 h-10 sm:h-12 rounded-xl bg-white/25 skeleton-shimmer mx-auto" />
          <div className="w-1/2 h-4 rounded-lg bg-white/15 skeleton-shimmer mx-auto" />
        </div>
      </section>

      {/* 2. Blog Toolbar: Search & Category Pills */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="w-full sm:w-80 h-11 rounded-xl bg-slate-100 skeleton-shimmer border border-[#E5EAF1]" />
          <div className="flex gap-2 overflow-x-auto w-full sm:w-auto">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-24 h-9 rounded-xl bg-slate-100 skeleton-shimmer shrink-0" />
            ))}
          </div>
        </div>

        {/* 3. Blog Cards Grid (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 pt-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <article
              key={index}
              className="bg-white rounded-2xl border border-[#E5EAF1] overflow-hidden shadow-xs flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full bg-slate-200 skeleton-shimmer">
                <div className="absolute top-3 left-3 w-20 h-5 rounded-full bg-slate-300/60 skeleton-shimmer" />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-3 rounded bg-slate-200 skeleton-shimmer" />
                    <span className="text-slate-300">•</span>
                    <div className="w-14 h-3 rounded bg-slate-200 skeleton-shimmer" />
                  </div>
                  <div className="w-full h-5 rounded bg-slate-200 skeleton-shimmer" />
                  <div className="w-3/4 h-5 rounded bg-slate-200 skeleton-shimmer" />
                  <div className="space-y-1.5 pt-1">
                    <div className="w-full h-3 rounded bg-slate-100 skeleton-shimmer" />
                    <div className="w-4/5 h-3 rounded bg-slate-100 skeleton-shimmer" />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E5EAF1] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-slate-200 skeleton-shimmer" />
                    <div className="w-24 h-3 rounded bg-slate-200 skeleton-shimmer" />
                  </div>
                  <div className="w-16 h-4 rounded bg-slate-100 skeleton-shimmer" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
