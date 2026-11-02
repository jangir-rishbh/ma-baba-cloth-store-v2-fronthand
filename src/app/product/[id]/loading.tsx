import React from "react";

export default function ProductLoading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Breadcrumb Skeleton */}
        <div className="flex items-center gap-2 mb-6 animate-pulse">
          <div className="h-4 w-12 bg-gray-200 rounded"></div>
          <div className="h-3 w-3 bg-gray-200 rounded"></div>
          <div className="h-4 w-20 bg-gray-200 rounded"></div>
          <div className="h-3 w-3 bg-gray-200 rounded"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>

        {/* Main Product Layout: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Left Column: Image Gallery Skeleton */}
          <div className="space-y-4">
            {/* Main Image Box */}
            <div className="relative aspect-[3/4] w-full rounded-2xl bg-gray-100 overflow-hidden border border-gray-100">
              <div className="absolute inset-0 bg-gradient-to-r from-gray-100 via-gray-200 to-gray-100 animate-pulse" />
            </div>

            {/* Thumbnail Row */}
            <div className="flex items-center gap-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="w-16 h-20 sm:w-20 sm:h-24 rounded-xl bg-gray-100 border border-gray-100 animate-pulse shrink-0"
                />
              ))}
            </div>
          </div>

          {/* Right Column: Product Info & BuyBox Skeleton */}
          <div className="space-y-6">
            {/* Category & New Badge */}
            <div className="flex items-center gap-2">
              <div className="h-5 w-24 bg-orange-100/60 rounded-full animate-pulse" />
              <div className="h-5 w-12 bg-gray-200 rounded-full animate-pulse" />
            </div>

            {/* Product Title */}
            <div className="space-y-2">
              <div className="h-8 w-3/4 bg-gray-200 rounded-lg animate-pulse" />
              <div className="h-8 w-1/2 bg-gray-200 rounded-lg animate-pulse" />
            </div>

            {/* Star Rating & Review Count */}
            <div className="flex items-center gap-2">
              <div className="h-4 w-28 bg-yellow-100 rounded animate-pulse" />
              <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-3 pt-2">
              <div className="h-9 w-28 bg-gray-300 rounded-lg animate-pulse" />
              <div className="h-5 w-20 bg-gray-200 rounded animate-pulse line-through" />
              <div className="h-5 w-16 bg-emerald-100 rounded-full animate-pulse" />
            </div>

            <div className="border-t border-gray-100 pt-6 space-y-5">
              {/* Variant Selector Skeleton (Colors) */}
              <div className="space-y-2">
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                <div className="flex gap-2">
                  {[1, 2, 3].map((c) => (
                    <div
                      key={c}
                      className="w-9 h-9 rounded-full bg-gray-200 animate-pulse border-2 border-white shadow-sm"
                    />
                  ))}
                </div>
              </div>

              {/* Size Selector Skeleton */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
                </div>
                <div className="flex flex-wrap gap-2">
                  {["S", "M", "L", "XL"].map((s) => (
                    <div
                      key={s}
                      className="w-14 h-11 rounded-xl bg-gray-100 border border-gray-200 animate-pulse"
                    />
                  ))}
                </div>
              </div>

              {/* Action Buttons: Add to Cart & Buy Now */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <div className="h-14 flex-1 rounded-xl bg-gray-200 animate-pulse" />
                <div className="h-14 flex-1 rounded-xl bg-orange-200 animate-pulse" />
              </div>
            </div>

            {/* Accordion / Highlights Skeleton */}
            <div className="border-t border-gray-100 pt-6 space-y-4">
              <div className="h-12 w-full bg-gray-50 rounded-xl animate-pulse" />
              <div className="h-12 w-full bg-gray-50 rounded-xl animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

