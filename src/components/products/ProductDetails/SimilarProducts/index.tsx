'use client';

import type { Product } from '@/types/product';
import ProductCard from '@/components/products/ProductCard';

type SimilarProductsProps = {
  products: Product[];
};

export default function SimilarProducts({ products }: SimilarProductsProps) {
  if (!products.length) return null;

  return (
    <section className="mt-12 border-t border-gray-200 pt-10">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900">Similar Products</h2>
        <p className="text-sm text-gray-500 mt-1">You may also like these</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
