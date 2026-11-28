import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/products/ProductCard";
import HeroBanner from "@/components/home/HeroBanner";
import PredictiveScrollPreloader from "@/components/home/PredictiveScrollPreloader";
import { fetchPaginatedProductsServer } from "@/lib/products";
import type { Product } from "@/types/product";
import { ArrowRight, ShieldCheck, Truck, RotateCcw, HeartHandshake, Compass } from "lucide-react";

export const revalidate = 300; // 5-minute ISR edge cache for ultra-fast instant page delivery

export const metadata: Metadata = {
  title: "Ma Baba Cloth Store | Premium Clothing & Ethnic Apparel",
  description:
    "Welcome to Ma Baba Cloth Store. Shop handcrafted ethnic textiles, traditional apparel, and contemporary menswear, womenswear, and kidswear.",
  alternates: {
    canonical: "https://www.mababa.store",
  },
  openGraph: {
    title: "Ma Baba Cloth Store | Premium Clothing & Ethnic Apparel",
    description:
      "Shop authentic everyday comfort and festive elegance with premium textiles, sarees, and modern apparel at Ma Baba Cloth Store.",
    url: "https://www.mababa.store",
    siteName: "Ma Baba Cloth Store",
  },
};

// Filter out broken placeholder / test dummy items
function isDisplayableProduct(p: Product): boolean {
  const name = (p.name || "").toLowerCase().trim();
  if (
    name === "test product" ||
    name.startsWith("test ") ||
    name === "t shirt" ||
    name === "abhi jangir" ||
    name === "wallet"
  ) {
    return false;
  }
  const img = (p.image || "").trim();
  return Boolean(img && img.startsWith("http") && !img.includes("example.com"));
}

export default async function Home() {
  const categories = [
    { id: 1, name: "Men", slug: "men", description: "Discover royal sherwanis, tailored suits, formal shirts, and kurtas." },
    { id: 2, name: "Women", slug: "women", description: "Explore elegant festive lehengas, silk sarees, and anarkali suits." },
    { id: 3, name: "Kids", slug: "kids", description: "Vibrant indo-western kurtas, festive frocks, and comfortable sets." },
    { id: 4, name: "Footwear", slug: "footwear", description: "Handcrafted traditional mojris, juttis, and contemporary footwear." },
    { id: 5, name: "Accessories", slug: "accessories", description: "Complete your festive look with curated dupattas and stoles." },
  ];

  // Fetch up to 12 products per category so filtering leaves a rich 4-8 card grid
  const categorySections = await Promise.all(
    categories.map(async (category) => {
      const { products, pagination } = await fetchPaginatedProductsServer({
        categoryId: category.id,
        limit: 12,
      });
      const validProducts = products.filter(isDisplayableProduct);
      return {
        category,
        products: validProducts.slice(0, 8),
        total: pagination?.total ?? validProducts.length,
      };
    })
  );

  const preloadSections = categorySections.map(({ category, products }) => ({
    id: category.id,
    images: (products || []).map((p) => p.image).filter(Boolean) as string[],
  }));

  return (
    <div className="py-6 sm:py-8 md:py-10 px-4 sm:px-6 md:px-8 bg-stone-50/70 min-h-screen">
      {/* 600px Lookahead Predictive Image Preloader */}
      <PredictiveScrollPreloader sections={preloadSections} />

      <div className="max-w-7xl mx-auto space-y-10 sm:space-y-12 md:space-y-14">
        {/* Quick Category Department Navigation Strip */}
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-1 scrollbar-none">
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-stone-900 text-white text-xs font-bold shrink-0 shadow-sm">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <span>Departments:</span>
          </div>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-stone-200 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50/40 text-xs sm:text-sm font-bold text-stone-700 transition-all shadow-2xs shrink-0"
            >
              <span>{cat.name}</span>
              <span className="text-[10px] text-stone-400 font-semibold uppercase tracking-wider">&rarr;</span>
            </Link>
          ))}
        </div>

        {/* 1. Premium Editorial Fashion Hero Banner */}
        <HeroBanner />

        {/* 2. Feature Value & Trust Highlights Bar */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 bg-white rounded-2xl p-5 sm:p-6 shadow-xs border border-stone-200/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 border border-orange-100">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-stone-900 text-xs sm:text-sm">Free Express Delivery</p>
              <p className="text-[11px] text-stone-500">On all prepaid orders</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-stone-900 text-xs sm:text-sm">7-Day Easy Returns</p>
              <p className="text-[11px] text-stone-500">Hassle-free doorstep pickup</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-stone-900 text-xs sm:text-sm">100% Genuine Apparel</p>
              <p className="text-[11px] text-stone-500">Directly from verified looms</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-stone-900 text-xs sm:text-sm">Trusted Since 1998</p>
              <p className="text-[11px] text-stone-500">Over 50,000+ satisfied families</p>
            </div>
          </div>
        </section>

        {/* 3. Dynamic Category Product Showcases */}
        {categorySections.map(({ category, products, total }, sectionIndex) => {
          if (!products || products.length === 0) return null;

          return (
            <section
              key={category.id}
              id={`category-section-${category.id}`}
              className={`space-y-5 ${sectionIndex > 0 ? "scroll-section-auto" : ""}`}
            >
              {/* Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200/80 pb-3.5">
                <div>
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-stone-900 tracking-tight uppercase">
                    {category.name}&apos;s <span className="text-orange-600">Collection</span>
                  </h2>
                  <p className="text-stone-500 text-xs sm:text-sm mt-0.5 font-medium">
                    {category.description}
                  </p>
                </div>
                <Link
                  href={`/category/${category.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-stone-900 hover:text-orange-600 transition-colors uppercase tracking-wider group shrink-0"
                >
                  <span>Explore All {total > products.length ? `(${total})` : `(${products.length})`}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6">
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
