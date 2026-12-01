import React from "react";

export default function BlogArticleLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-sans pb-24">
      <div className="bg-white border-b border-[#E5EAF1] py-3">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-center gap-2">
          <div className="w-14 h-4 rounded bg-slate-200 skeleton-shimmer" />
          <div className="w-24 h-4 rounded bg-slate-200 skeleton-shimmer" />
          <div className="w-40 h-4 rounded bg-slate-200 skeleton-shimmer" />
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full space-y-6">
        <div className="w-28 h-6 rounded-full bg-slate-200 skeleton-shimmer" />
        <div className="w-full h-10 sm:h-12 rounded-xl bg-slate-200 skeleton-shimmer" />
        <div className="w-2/3 h-8 rounded-xl bg-slate-200 skeleton-shimmer" />
        <div className="flex gap-4">
          <div className="w-32 h-4 rounded bg-slate-100 skeleton-shimmer" />
          <div className="w-24 h-4 rounded bg-slate-100 skeleton-shimmer" />
        </div>
        <div className="aspect-[16/9] w-full rounded-2xl bg-slate-200 skeleton-shimmer" />
        <div className="space-y-3 pt-4">
          <div className="w-full h-4 rounded bg-slate-100 skeleton-shimmer" />
          <div className="w-full h-4 rounded bg-slate-100 skeleton-shimmer" />
          <div className="w-5/6 h-4 rounded bg-slate-100 skeleton-shimmer" />
          <div className="w-3/5 h-6 rounded bg-slate-200 skeleton-shimmer mt-4" />
          <div className="w-full h-4 rounded bg-slate-100 skeleton-shimmer" />
          <div className="w-4/5 h-4 rounded bg-slate-100 skeleton-shimmer" />
        </div>
      </main>
    </div>
  );
}
