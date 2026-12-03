"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import type { Product, PaginationMeta } from "@/types/product";
import ProductCard from "@/components/products/ProductCard";
import ProductCardSkeleton from "@/components/products/ProductCardSkeleton";
import { fetchPaginatedProductsClient } from "@/lib/products";
import { RefreshCw, AlertCircle, ArrowDown } from "lucide-react";

interface InfiniteProductGridProps {
  initialProducts: Product[];
  initialPagination: PaginationMeta;
  categoryId?: number;
  search?: string;
  sort?: string;
  isNew?: boolean;
  onSale?: boolean;
  gridClassName?: string;
  emptyMessage?: string;
}

export default function InfiniteProductGrid({
  initialProducts,
  initialPagination,
  categoryId,
  search,
  sort,
  isNew,
  onSale,
  gridClassName = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6",
  emptyMessage = "No products found in this collection.",
}: InfiniteProductGridProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [pagination, setPagination] = useState<PaginationMeta>(initialPagination);
  const [loadingNext, setLoadingNext] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef<boolean>(false);

  // Synchronize when initial props change (e.g. navigation to another category)
  useEffect(() => {
    setProducts(initialProducts);
    setPagination(initialPagination);
    setError(null);
    loadingRef.current = false;
  }, [initialProducts, initialPagination]);

  const loadNextBatch = useCallback(async () => {
    if (loadingRef.current || !pagination.hasNextPage) return;

    loadingRef.current = true;
    setLoadingNext(true);
    setError(null);

    const nextPage = pagination.page + 1;
    const limit = pagination.limit || 12;

    try {
      const res = await fetchPaginatedProductsClient({
        categoryId,
        search,
        sort,
        isNew,
        onSale,
        page: nextPage,
        limit,
      });

      if (res.products && res.products.length > 0) {
        setProducts((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const uniqueNew = res.products.filter((p) => !existingIds.has(p.id));
          return [...prev, ...uniqueNew];
        });
        setPagination(res.pagination);
      } else {
        // No more items returned
        setPagination((prev) => ({ ...prev, hasNextPage: false }));
      }
    } catch (err) {
      console.error("[InfiniteProductGrid] Error fetching next batch:", err);
      setError("Unable to load more products. Please check your connection.");
    } finally {
      loadingRef.current = false;
      setLoadingNext(false);
    }
  }, [categoryId, search, sort, isNew, onSale, pagination.hasNextPage, pagination.page, pagination.limit]);

  // IntersectionObserver for progressive infinite scrolling
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting && !loadingRef.current && pagination.hasNextPage) {
          loadNextBatch();
        }
      },
      {
        rootMargin: "300px", // Trigger 300px before customer hits bottom
        threshold: 0.1,
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [loadNextBatch, pagination.hasNextPage]);

  if (!products || products.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-gray-500 font-medium text-base">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Product Cards Grid */}
      <div className={gridClassName}>
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            priority={index < 4} // Priority preload only for first 4 cards above the fold
          />
        ))}

        {/* Shimmer Skeletons appended during next batch fetch */}
        {loadingNext && <ProductCardSkeleton count={4} />}
      </div>

      {/* Sentinel for IntersectionObserver */}
      <div ref={sentinelRef} className="h-6 w-full pointer-events-none" aria-hidden="true" />

      {/* Inline Retry UI if an error occurs */}
      {error && (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadNextBatch}
            disabled={loadingNext}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingNext ? "animate-spin" : ""}`} />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Accessible Manual "Load More" button fallback */}
      {pagination.hasNextPage && !loadingNext && !error && (
        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={loadNextBatch}
            className="group flex items-center gap-2 px-6 py-2.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold uppercase tracking-wider transition-all shadow-sm hover:shadow active:scale-95"
          >
            <span>Load More Products</span>
            <ArrowDown className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
          </button>
        </div>
      )}

      {/* Reached End of Catalog Indicator */}
      {!pagination.hasNextPage && products.length > 8 && (
        <div className="text-center pt-8 border-t border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            You&apos;ve reached the end of this collection
          </p>
        </div>
      )}
    </div>
  );
}

