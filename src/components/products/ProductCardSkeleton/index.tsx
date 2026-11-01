import React from "react";

interface ProductCardSkeletonProps {
  count?: number;
}

export default function ProductCardSkeleton({ count = 1 }: ProductCardSkeletonProps) {
  const items = Array.from({ length: count }, (_, i) => i);

  return (
    <>
      {items.map((i) => (
        <div
          key={i}
          className="group bg-white rounded-xl overflow-hidden border border-gray-100 flex flex-col h-full animate-pulse motion-reduce:animate-none"
          aria-hidden="true"
        >
          {/* Image aspect ratio container matches ProductCard exact aspect-[3/4] */}
          <div className="relative aspect-[3/4] w-full bg-slate-100 motion-reduce:bg-slate-200">
            {/* Top badge shimmer */}
            <div className="absolute top-3 left-3 h-5 w-12 rounded bg-slate-200" />
            {/* Wishlist button placeholder */}
            <div className="absolute top-3 right-3 h-8 w-8 rounded-full bg-slate-200/80" />
          </div>

          {/* Info section */}
          <div className="p-4 flex flex-col flex-1 justify-between gap-3">
            <div className="space-y-2">
              {/* Category */}
              <div className="h-3 w-16 rounded bg-slate-100" />
              {/* Title */}
              <div className="h-4 w-4/5 rounded bg-slate-200" />
              <div className="h-4 w-2/5 rounded bg-slate-100" />
            </div>

            {/* Price and rating footer */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-50">
              <div className="flex items-baseline gap-2">
                <div className="h-5 w-16 rounded bg-slate-200" />
                <div className="h-3.5 w-10 rounded bg-slate-100" />
              </div>
              <div className="h-4 w-12 rounded bg-slate-100" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

