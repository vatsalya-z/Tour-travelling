import React from "react";

export default function TourDetailLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans pb-20">
      {/* 1. Breadcrumb Skeleton */}
      <div className="bg-white border-b border-[#E5EAF1] py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-2">
          <div className="w-12 h-3.5 rounded bg-slate-200 skeleton-shimmer" />
          <span className="text-slate-300">/</span>
          <div className="w-24 h-3.5 rounded bg-slate-200 skeleton-shimmer" />
          <span className="text-slate-300">/</span>
          <div className="w-36 h-3.5 rounded bg-slate-200 skeleton-shimmer" />
        </div>
      </div>

      {/* 2. Hero Section Skeleton */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch mb-8">
          {/* Left: Hero Image Placeholder */}
          <div className="relative w-full h-[280px] sm:h-[380px] lg:h-[480px] rounded-2xl bg-slate-200 skeleton-shimmer overflow-hidden border border-[#E5EAF1]">
            <div className="absolute top-4 right-4 w-20 h-6 rounded-full bg-slate-300/70 skeleton-shimmer" />
            <div className="absolute bottom-4 right-4 w-16 h-7 rounded-md bg-slate-800/40 skeleton-shimmer" />
          </div>

          {/* Right: Package Title, Metrics & Booking Skeleton Card */}
          <div className="flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Badges */}
              <div className="flex gap-2">
                <div className="w-24 h-6 rounded-full bg-amber-100 skeleton-shimmer" />
                <div className="w-20 h-6 rounded-full bg-slate-200 skeleton-shimmer" />
                <div className="w-28 h-6 rounded-full bg-emerald-100 skeleton-shimmer" />
              </div>

              {/* Title & Route */}
              <div className="w-4/5 h-8 sm:h-10 rounded-lg bg-slate-200 skeleton-shimmer" />
              <div className="w-3/5 h-4 rounded bg-slate-100 skeleton-shimmer" />
              <div className="w-full h-16 rounded-xl bg-slate-100 skeleton-shimmer" />
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-4 gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1]">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-6 h-6 rounded-full bg-slate-200 skeleton-shimmer" />
                  <div className="w-12 h-3 rounded bg-slate-200 skeleton-shimmer" />
                </div>
              ))}
            </div>

            {/* Price & CTA Action Box */}
            <div className="p-5 rounded-2xl bg-[#082B50]/5 border border-[#E5EAF1] space-y-4">
              <div className="flex justify-between items-baseline">
                <div className="space-y-1">
                  <div className="w-24 h-3.5 rounded bg-slate-200 skeleton-shimmer" />
                  <div className="w-36 h-7 rounded bg-slate-300 skeleton-shimmer" />
                </div>
                <div className="w-24 h-5 rounded-full bg-emerald-100 skeleton-shimmer" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="w-full h-12 rounded-xl bg-[#F15A24]/40 skeleton-shimmer" />
                <div className="w-full h-12 rounded-xl bg-emerald-600/30 skeleton-shimmer" />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Sub-Nav Tabs Skeleton */}
        <div className="border-y border-[#E5EAF1] py-3 my-6 flex gap-3 overflow-x-auto">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="w-24 sm:w-28 h-8 rounded-lg bg-slate-200 skeleton-shimmer shrink-0" />
          ))}
        </div>

        {/* 4. Itinerary & Details Content Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
          <div className="lg:col-span-8 space-y-6">
            <div className="w-48 h-7 rounded bg-slate-200 skeleton-shimmer" />
            
            {/* Itinerary Accordion Skeletons */}
            {[1, 2, 3].map((day) => (
              <div key={day} className="rounded-2xl border border-[#E5EAF1] p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-6 rounded-full bg-slate-200 skeleton-shimmer" />
                    <div className="w-48 h-5 rounded bg-slate-200 skeleton-shimmer" />
                  </div>
                  <div className="w-6 h-6 rounded-full bg-slate-200 skeleton-shimmer" />
                </div>
                <div className="w-full h-12 rounded bg-slate-100 skeleton-shimmer" />
                <div className="flex gap-2">
                  <div className="w-24 h-4 rounded bg-slate-100 skeleton-shimmer" />
                  <div className="w-28 h-4 rounded bg-slate-100 skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>

          {/* Right Sticky Sidebar Skeleton */}
          <div className="lg:col-span-4 space-y-5">
            <div className="p-5 rounded-2xl border border-[#E5EAF1] space-y-4">
              <div className="w-32 h-5 rounded bg-slate-200 skeleton-shimmer" />
              <div className="w-full h-10 rounded-xl bg-slate-200 skeleton-shimmer" />
              <div className="w-full h-10 rounded-xl bg-slate-200 skeleton-shimmer" />
              <div className="w-full h-10 rounded-xl bg-slate-200 skeleton-shimmer" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
