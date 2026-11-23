import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Truck, RotateCcw, Heart, Phone, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 text-gray-600 text-sm mt-auto">
      {/* Service Highlights Strip */}
      <div className="border-b border-gray-100 bg-gray-50/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-2">
              <Truck className="w-5 h-5" />
            </div>
            <p className="font-bold text-gray-900 text-xs sm:text-sm">Free Express Delivery</p>
            <p className="text-[11px] text-gray-400">On all prepaid orders</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
              <RotateCcw className="w-5 h-5" />
            </div>
            <p className="font-bold text-gray-900 text-xs sm:text-sm">7-Day Easy Returns</p>
            <p className="text-[11px] text-gray-400">Doorstep pickup available</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <p className="font-bold text-gray-900 text-xs sm:text-sm">100% Genuine Apparel</p>
            <p className="text-[11px] text-gray-400">Directly from artisan looms</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-2">
              <Heart className="w-5 h-5" />
            </div>
            <p className="font-bold text-gray-900 text-xs sm:text-sm">Trusted Since 1998</p>
            <p className="text-[11px] text-gray-400">Over 50,000 happy families</p>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand Info */}
        <div className="space-y-4">
          <Link href="/category/men" className="flex items-center gap-3 group">
            <div className="relative h-11 w-11 rounded-xl overflow-hidden shadow-xs border border-rose-100 flex-shrink-0">
              <Image
                src="/logo.png"
                alt="Ma Baba Cloth Store Logo"
                width={44}
                height={44}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <span className="text-lg font-black text-gray-900 tracking-tight uppercase group-hover:text-orange-600 transition-colors">
                Ma Baba <span className="text-orange-600">Cloth Store</span>
              </span>
              <p className="text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                Premium Apparel Since 1998
              </p>
            </div>
          </Link>
          <p className="text-xs text-gray-500 leading-relaxed">
            Crafting premium everyday comfort and festive elegance with authentic textiles and timeless designs.
          </p>
          <div className="space-y-2 text-xs text-gray-500 pt-2">
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-orange-600" />
              support@mababa.store
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-orange-600" />
              +91 98765 43210 (Mon - Sat, 10am - 7pm)
            </p>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-4">Shop Collections</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/category/men" className="hover:text-orange-600 transition-colors">
                Men&apos;s Collection
              </Link>
            </li>
            <li>
              <Link href="/category/women" className="hover:text-orange-600 transition-colors">
                Women&apos;s Collection
              </Link>
            </li>
            <li>
              <Link href="/category/kids" className="hover:text-orange-600 transition-colors">
                Kids &amp; Infants
              </Link>
            </li>
            <li>
              <Link href="/category/footwear" className="hover:text-orange-600 transition-colors">
                Footwear &amp; Slippers
              </Link>
            </li>
            <li>
              <Link href="/category/accessories" className="hover:text-orange-600 transition-colors">
                Accessories &amp; Essentials
              </Link>
            </li>
          </ul>
        </div>

        {/* Company & Editorial (Static ISR Pages) */}
        <div>
          <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-4">Company &amp; Journal</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/about" className="hover:text-orange-600 transition-colors font-medium">
                About Our Heritage
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-orange-600 transition-colors font-medium">
                The Ma Baba Journal (Blog)
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-orange-600 transition-colors font-medium">
                Frequently Asked Questions (FAQ)
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-orange-600 transition-colors font-medium">
                Track Your Order
              </Link>
            </li>
          </ul>
        </div>

        {/* Legal & Policies */}
        <div>
          <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-4">Policies &amp; Trust</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/terms" className="hover:text-orange-600 transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-orange-600 transition-colors">
                Privacy &amp; Security Policy
              </Link>
            </li>
            <li>
              <Link href="/terms#returns" className="hover:text-orange-600 transition-colors">
                Shipping &amp; Return Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright Sub-bar */}
      <div className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} Ma Baba Cloth Store. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Engineered with Next.js &amp; Django with ISR and Redis-backed caching.
          </p>
        </div>
      </div>
    </footer>
  );
}

