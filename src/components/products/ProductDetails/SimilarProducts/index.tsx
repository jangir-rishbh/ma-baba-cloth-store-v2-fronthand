'use client';

import React, { useEffect, useState } from 'react';
import type { Product } from '@/types/product';
import ProductCard from '@/components/products/ProductCard';
import ProductCardSkeleton from '@/components/products/ProductCardSkeleton';
import { fetchPaginatedProductsClient } from '@/lib/products';

type SimilarProductsProps = {
  products?: Product[];
  categoryId?: number | null;
  currentProductId?: number;
};

export default function SimilarProducts({
  products: initialProducts,
  categoryId,
  currentProductId,
}: SimilarProductsProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts || []);
  const [loading, setLoading] = useState<boolean>(!initialProducts || initialProducts.length === 0);

  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      setProducts(initialProducts);
      setLoading(false);
      return;
    }

    if (!categoryId) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);

    fetchPaginatedProductsClient({ categoryId, limit: 9 })
      .then((res) => {
        if (!isMounted) return;
        const filtered = (res.products || [])
          .filter((p) => p.id !== currentProductId)
          .slice(0, 8);
        setProducts(filtered);
      })
      .catch((err) => {
        console.warn('[SimilarProducts] Failed to load similar items:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [categoryId, currentProductId, initialProducts]);

  if (!loading && !products.length) return null;

  return (
    <section className="mt-12 border-t border-gray-200 pt-10">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Similar Products</h2>
        <p className="text-sm text-gray-500 mt-1">You may also like these</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))
          : products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
      </div>
    </section>
  );
}
