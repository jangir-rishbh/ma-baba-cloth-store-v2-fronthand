import React from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Award, HeartHandshake, ShieldCheck, Clock } from "lucide-react";

// Next.js ISR: Revalidate static HTML at most once every 24 hours (86,400 seconds)
export const revalidate = 86400;

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] pb-20">
      {/* Top Banner / Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-800" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">About Ma Baba Cloth Store</h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              Heritage of authenticity, premium textiles & everyday comfort since 1998.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-10 space-y-12">
        {/* Hero Section */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-100 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-bold mb-6">
            <Sparkles className="w-4 h-4" />
            Our Heritage & Craftsmanship
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight mb-6">
            Dressing Generations with Trust, Quality & Elegance
          </h2>
          <p className="text-gray-600 leading-relaxed text-base sm:text-lg mb-6">
            Founded with a passion for quality fabrics and timeless attire, <strong>Ma Baba Cloth Store</strong> has grown
            from a cherished local boutique into a premier contemporary fashion destination. We believe that true fashion
            is not just about trends—it is about fabric integrity, craftsmanship, and how confident you feel wearing it.
          </p>
          <p className="text-gray-600 leading-relaxed text-base sm:text-lg">
            From handcrafted ethnic wear to contemporary daily essentials, every stitch is inspected to meet the
            highest standards of comfort and longevity.
          </p>
        </div>

        {/* Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-4">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Uncompromised Quality</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              We hand-select breathable cottons, premium linens, and resilient textiles engineered to retain their color and shape.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Customer-First Ethos</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Transparent pricing, easy 7-day hassle-free returns, and dedicated support for every customer.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">100% Genuine Apparel</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              Every garment is 100% authentic, sourced directly from verified artisan looms and certified fabric manufacturers.
            </p>
          </div>
        </div>

        {/* Call to action */}
        <div className="bg-gradient-to-br from-gray-900 to-black text-white rounded-3xl p-8 sm:p-12 text-center">
          <h3 className="text-2xl sm:text-3xl font-black mb-4">Ready to Refresh Your Wardrobe?</h3>
          <p className="text-gray-400 max-w-xl mx-auto mb-8 text-sm sm:text-base">
            Explore our latest arrivals across Men, Women, Kids, Footwear, and Accessories.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-bold px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-orange-600/30"
          >
            Shop Latest Collection
          </Link>
        </div>
      </div>
    </div>
  );
}

