import React from "react";

export default function MyEnquiriesLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] font-sans pb-24">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E5EAF1] shadow-xs">
          <div className="space-y-2">
            <div className="w-48 h-7 rounded-lg bg-slate-200 skeleton-shimmer" />
            <div className="w-64 h-4 rounded bg-slate-100 skeleton-shimmer" />
          </div>
          <div className="w-32 h-10 rounded-xl bg-slate-200 skeleton-shimmer" />
        </div>

        {/* Tabs Skeleton */}
        <div className="flex gap-2 border-b border-[#E5EAF1] pb-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="w-24 h-8 rounded-lg bg-slate-200 skeleton-shimmer" />
          ))}
        </div>

        {/* Booking Card Skeletons */}
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-[#E5EAF1] p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5EAF1]">
                <div className="space-y-1.5">
                  <div className="w-56 h-6 rounded bg-slate-200 skeleton-shimmer" />
                  <div className="w-32 h-3.5 rounded bg-slate-100 skeleton-shimmer" />
                </div>
                <div className="w-24 h-7 rounded-full bg-slate-200 skeleton-shimmer" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
                {[1, 2, 3, 4].map((col) => (
                  <div key={col} className="space-y-1">
                    <div className="w-16 h-3 rounded bg-slate-100 skeleton-shimmer" />
                    <div className="w-24 h-4 rounded bg-slate-200 skeleton-shimmer" />
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#E5EAF1] flex justify-end gap-3">
                <div className="w-28 h-9 rounded-xl bg-slate-100 skeleton-shimmer" />
                <div className="w-32 h-9 rounded-xl bg-slate-200 skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
