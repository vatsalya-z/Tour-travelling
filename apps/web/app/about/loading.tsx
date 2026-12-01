import React from "react";

export default function AboutLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans pb-20">
      {/* 1. Hero Skeleton */}
      <section className="relative w-full py-16 sm:py-24 bg-[#082B50] text-white overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <div className="w-28 h-6 rounded-full bg-white/20 skeleton-shimmer mx-auto" />
          <div className="w-3/4 h-10 sm:h-12 rounded-xl bg-white/25 skeleton-shimmer mx-auto" />
          <div className="w-1/2 h-4 rounded-lg bg-white/15 skeleton-shimmer mx-auto" />
        </div>
      </section>

      {/* 2. Stats Skeleton */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10 w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-6 rounded-2xl bg-white border border-[#E5EAF1] shadow-xs text-center space-y-2">
              <div className="w-20 h-8 rounded-lg bg-slate-200 skeleton-shimmer mx-auto" />
              <div className="w-24 h-4 rounded bg-slate-100 skeleton-shimmer mx-auto" />
            </div>
          ))}
        </div>
      </section>

      {/* 3. Story / Mission Section Skeleton */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <div className="w-32 h-6 rounded-full bg-slate-200 skeleton-shimmer" />
            <div className="w-4/5 h-8 rounded-lg bg-slate-200 skeleton-shimmer" />
            <div className="space-y-2 pt-2">
              <div className="w-full h-4 rounded bg-slate-100 skeleton-shimmer" />
              <div className="w-full h-4 rounded bg-slate-100 skeleton-shimmer" />
              <div className="w-3/4 h-4 rounded bg-slate-100 skeleton-shimmer" />
            </div>
          </div>
          <div className="aspect-[4/3] rounded-2xl bg-slate-200 skeleton-shimmer border border-[#E5EAF1]" />
        </div>
      </section>
    </div>
  );
}
