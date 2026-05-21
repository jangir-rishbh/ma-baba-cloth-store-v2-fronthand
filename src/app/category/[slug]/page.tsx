import ProductCard from "@/components/products/ProductCard";
import { dummyProducts } from "@/data/products";
import { notFound } from "next/navigation";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  
  // Format slug to match our category data (e.g., 'men' -> 'Men')
  const category = slug.charAt(0).toUpperCase() + slug.slice(1).replace('-', ' ');
  const validCategories = ['Men', 'Women', 'Kids', 'Footwear', 'Accessories'];
  
  if (!validCategories.includes(category)) {
    notFound();
  }

  const categoryProducts = dummyProducts.filter(p => p.category === category);

  return (
    <div className="py-12 px-4 md:px-8 bg-gray-50 min-h-screen">
      <div className="container mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase">
            {category} <span className="text-orange-600">Collection</span>
          </h1>
          <p className="text-gray-500 mt-2 font-medium tracking-wide">
            Browse our premium selection of {category.toLowerCase()} wear.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categoryProducts.map((product) => (
            <ProductCard key={product.id} product={product as any} />
          ))}
        </div>
      </div>
    </div>
  );
}
