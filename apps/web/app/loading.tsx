import React from "react";

export default function RootLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans">
      {/* Hero Banner Skeleton */}
      <div className="w-full aspect-[2170/725] min-h-[340px] max-h-[640px] bg-[#082B50]/10 skeleton-shimmer relative overflow-hidden flex items-center justify-center">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-4">
          <div className="w-32 h-6 rounded-full bg-slate-200 skeleton-shimmer mx-auto" />
          <div className="w-3/4 h-10 sm:h-12 rounded-xl bg-slate-300 skeleton-shimmer mx-auto" />
          <div className="w-1/2 h-4 rounded-lg bg-slate-200 skeleton-shimmer mx-auto" />
        </div>
      </div>

      {/* Featured Cards Strip Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 w-full space-y-6">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <div className="w-48 h-6 rounded bg-slate-200 skeleton-shimmer" />
            <div className="w-64 h-4 rounded bg-slate-100 skeleton-shimmer" />
          </div>
          <div className="w-28 h-9 rounded-xl bg-slate-100 skeleton-shimmer" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-[#E5EAF1] overflow-hidden bg-white shadow-xs space-y-3"
            >
              <div className="aspect-[16/10] bg-slate-200 skeleton-shimmer" />
              <div className="p-4 space-y-2">
                <div className="w-3/4 h-5 rounded bg-slate-200 skeleton-shimmer" />
                <div className="w-1/2 h-4 rounded bg-slate-100 skeleton-shimmer" />
                <div className="pt-2 flex justify-between items-center border-t border-slate-100">
                  <div className="w-20 h-4 rounded bg-slate-200 skeleton-shimmer" />
                  <div className="w-16 h-8 rounded-lg bg-slate-200 skeleton-shimmer" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
