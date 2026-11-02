import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import { fetchPaginatedProductsServer } from "@/lib/products";

export const revalidate = 30; // 30 seconds ISR edge cache for fast live catalog updates

export default async function Home() {
  const categories = [
    { id: 1, name: "Men" },
    { id: 2, name: "Women" },
    { id: 3, name: "Kids" },
    { id: 4, name: "Footwear" },
    { id: 5, name: "Accessories" },
  ];

  // Fetch up to 8 products per category concurrently for balanced 2-row preview (4 cards/row)
  const categorySections = await Promise.all(
    categories.map(async (category) => {
      const { products, pagination } = await fetchPaginatedProductsServer({
        categoryId: category.id,
        limit: 8,
      });
      return { category, products, total: pagination?.total ?? products.length };
    })
  );

  return (
    <div className="py-12 px-4 md:px-8 bg-gray-50 min-h-screen">
      <div className="container mx-auto space-y-20">
        {categorySections.map(({ category, products, total }, sectionIndex) => {
          if (!products || products.length === 0) return null;

          return (
            <section key={category.id} className="space-y-8">
              <div className="flex items-end justify-between border-b border-gray-200 pb-4">
                <div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">
                    {category.name}&apos;s <span className="text-orange-600">Collection</span>
                  </h2>
                  <p className="text-gray-500 text-sm mt-1 font-medium tracking-wide">
                    Explore our latest premium {category.name.toLowerCase()} apparel and more.
                  </p>
                </div>
                <Link
                  href={`/category/${category.name.toLowerCase()}`}
                  className="text-sm font-bold text-black hover:text-orange-600 transition-colors uppercase tracking-widest border-b-2 border-black hover:border-orange-600 pb-1"
                >
                  View All {total > products.length ? `(${total})` : `(${products.length})`}
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product, cardIndex) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={sectionIndex === 0 && cardIndex < 4}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
