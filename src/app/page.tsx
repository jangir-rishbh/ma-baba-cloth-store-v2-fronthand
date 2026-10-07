import ProductCard from "@/components/products/ProductCard";
import { fetchProductsServer } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function Home() {
  const categories = [
    { id: 1, name: "Men" },
    { id: 2, name: "Women" },
    { id: 3, name: "Kids" },
    { id: 4, name: "Footwear" },
    { id: 5, name: "Accessories" },
  ];
  const allProducts = await fetchProductsServer();

  return (
    <div className="py-12 px-4 md:px-8 bg-gray-50 min-h-screen">
      <div className="container mx-auto space-y-20">
        {categories.map((category) => {
          const categoryProducts = allProducts.filter((p) => p.categoryId === category.id);

          if (categoryProducts.length === 0) return null;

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
                <button
                  type="button"
                  className="text-sm font-bold text-black hover:text-orange-600 transition-colors uppercase tracking-widest border-b-2 border-black hover:border-orange-600 pb-1"
                >
                  View All
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {categoryProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
