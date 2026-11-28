import React from 'react'

export const ProductDetailSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 animate-pulse">
      {/* Left image skeleton */}
      <div className="w-full aspect-square sm:aspect-[4/3] md:aspect-square bg-slate-200/70 rounded-lg border border-slate-200" />

      {/* Right info skeleton */}
      <div className="flex flex-col gap-6 text-left">
        <div className="space-y-2">
          <div className="h-8 w-4/5 bg-slate-200 rounded" />
          <div className="h-8 w-2/3 bg-slate-200 rounded" />
        </div>

        <div className="space-y-1 py-1">
          <div className="h-3 w-12 bg-slate-200/70 rounded" />
          <div className="h-9 w-40 bg-slate-200 rounded" />
        </div>

        <div className="flex items-center gap-3 pt-1">
          <div className="h-11 w-32 bg-slate-200 rounded" />
          <div className="h-11 flex-1 bg-slate-200 rounded" />
        </div>

        <div className="pt-5 border-t border-slate-100 space-y-2.5">
          <div className="h-3 w-28 bg-slate-200 rounded" />
          <div className="h-4 w-full bg-slate-200/60 rounded" />
          <div className="h-4 w-5/6 bg-slate-200/60 rounded" />
          <div className="h-4 w-2/3 bg-slate-200/60 rounded" />
        </div>
      </div>
    </div>
  )
}
