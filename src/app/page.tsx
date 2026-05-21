import ProductCard from "@/components/products/ProductCard";
import { dummyProducts } from "@/data/products";

export default function Home() {
  const categories = ['Men', 'Women', 'Kids', 'Footwear', 'Accessories'];

  return (
    <div className="py-12 px-4 md:px-8 bg-gray-50 min-h-screen">
      <div className="container mx-auto space-y-20">
        {categories.map((category) => {
          const categoryProducts = dummyProducts.filter(p => p.category === category);
          
          return (
            <section key={category} className="space-y-8">
              {/* Section Header */}
              <div className="flex items-end justify-between border-b border-gray-200 pb-4">
                <div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">
                    {category}'s <span className="text-orange-600">Collection</span>
                  </h2>
                  <p className="text-gray-500 text-sm mt-1 font-medium tracking-wide">
                    Explore our latest premium {category.toLowerCase()} apparel and more.
                  </p>
                </div>
                <button className="text-sm font-bold text-black hover:text-orange-600 transition-colors uppercase tracking-widest border-b-2 border-black hover:border-orange-600 pb-1">
                  View All
                </button>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {categoryProducts.map((product) => (
                  <ProductCard key={product.id} product={product as any} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
