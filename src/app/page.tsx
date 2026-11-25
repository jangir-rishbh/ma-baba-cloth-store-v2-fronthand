import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/products/ProductCard";
import { fetchPaginatedProductsServer } from "@/lib/products";
import { Sparkles, ArrowRight, ShieldCheck, Truck, RotateCcw, HeartHandshake } from "lucide-react";

export const revalidate = 30; // 30 seconds ISR edge cache for fast live catalog updates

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

export default async function Home() {
  const categories = [
    { id: 1, name: "Men", slug: "men", description: "Discover everyday classics, tailored shirts, and traditional kurtas." },
    { id: 2, name: "Women", slug: "women", description: "Explore elegant ethnic sarees, kurties, and modern silhouettes." },
    { id: 3, name: "Kids", slug: "kids", description: "Vibrant, durable, and comfortable apparel for boys and girls." },
    { id: 4, name: "Footwear", slug: "footwear", description: "Handcrafted traditional juttis and modern footwear." },
    { id: 5, name: "Accessories", slug: "accessories", description: "Complete your festive look with curated stoles and accessories." },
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
    <div className="py-8 md:py-12 px-4 md:px-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-linear-to-r from-orange-600 via-amber-600 to-rose-600 text-white p-8 sm:p-12 md:p-16 shadow-xl">
          <div className="relative z-10 max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              <span>Premium Everyday & Festive Apparel</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
              Crafted With <span className="underline decoration-amber-300 underline-offset-8">Comfort</span> &amp; Elegance
            </h1>
            <p className="text-white/90 text-sm sm:text-base leading-relaxed font-medium">
              Welcome to <strong className="text-white">Ma Baba Cloth Store</strong>. Shop handcrafted textiles, traditional ethnic wear, and modern collections for the whole family.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/category/men"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-orange-700 font-bold rounded-xl hover:bg-orange-50 transition-all shadow-md hover:shadow-lg text-sm"
              >
                <span>Shop Men</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/category/women"
                className="inline-flex items-center gap-2 px-6 py-3 bg-orange-700/50 hover:bg-orange-700/70 text-white font-bold rounded-xl transition-all border border-white/30 text-sm"
              >
                <span>Shop Women</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/category/kids"
                className="inline-flex items-center gap-2 px-6 py-3 bg-black/25 hover:bg-black/40 text-white font-bold rounded-xl transition-all border border-white/20 text-sm"
              >
                <span>Shop Kids</span>
              </Link>
            </div>
          </div>

          {/* Decorative Background Accents */}
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute right-40 -top-20 w-64 h-64 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />
        </section>

        {/* Feature Highlights Bar */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white rounded-2xl p-6 shadow-xs border border-gray-100">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-xs sm:text-sm">Free Express Delivery</p>
              <p className="text-[11px] text-gray-500">On all prepaid orders</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-xs sm:text-sm">7-Day Easy Returns</p>
              <p className="text-[11px] text-gray-500">Hassle-free doorstep pickup</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-xs sm:text-sm">100% Genuine Apparel</p>
              <p className="text-[11px] text-gray-500">Directly from verified looms</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-xs sm:text-sm">Trusted Since 1998</p>
              <p className="text-[11px] text-gray-500">Over 50,000+ satisfied families</p>
            </div>
          </div>
        </section>

        {/* Dynamic Category Product Sections */}
        {categorySections.map(({ category, products, total }, sectionIndex) => {
          if (!products || products.length === 0) return null;

          return (
            <section key={category.id} className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-gray-200 pb-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight uppercase">
                    {category.name}&apos;s <span className="text-orange-600">Collection</span>
                  </h2>
                  <p className="text-gray-500 text-xs sm:text-sm mt-1 font-medium">
                    {category.description}
                  </p>
                </div>
                <Link
                  href={`/category/${category.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-900 hover:text-orange-600 transition-colors uppercase tracking-wider group shrink-0"
                >
                  <span>View All {total > products.length ? `(${total})` : `(${products.length})`}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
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
