import { notFound } from "next/navigation";
import InfiniteProductGrid from "@/components/products/InfiniteProductGrid";
import { fetchPaginatedProductsServer } from "@/lib/products";

export const revalidate = 30; // ISR 30-second revalidation cache

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const CATEGORY_SLUGS: Record<string, { id: number; name: string }> = {
    "men": { id: 1, name: "Men" },
    "women": { id: 2, name: "Women" },
    "kids": { id: 3, name: "Kids" },
    "footwear": { id: 4, name: "Footwear" },
    "shoes": { id: 4, name: "Footwear" },
    "accessories": { id: 5, name: "Accessories" },
  };

  const category = CATEGORY_SLUGS[slug.toLowerCase()];

  if (!category) {
    notFound();
  }

  // Fetch initial batch of 12 items server-side for instant initial render & SEO
  const { products, pagination } = await fetchPaginatedProductsServer({
    categoryId: category.id,
    page: 1,
    limit: 12,
  });

  return (
    <div className="py-12 px-4 md:px-8 bg-gray-50 min-h-screen">
      <div className="container mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase">
            {category.name} <span className="text-orange-600">Collection</span>
          </h1>
          <p className="text-gray-500 mt-2 font-medium tracking-wide">
            Browse our premium selection of {category.name.toLowerCase()} wear.
          </p>
        </div>

        <InfiniteProductGrid
          initialProducts={products}
          initialPagination={pagination}
          categoryId={category.id}
          gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        />
      </div>
    </div>
  );
}
