"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, ArrowRight, ShieldCheck, Flame, Award } from "lucide-react";

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-gray-900 to-stone-950 text-white shadow-2xl border border-white/10 transform-gpu">
      {/* Ambient luxury light aura (rendered only on desktop to eliminate mobile GPU fillrate bottlenecks) */}
      <div className="hidden md:block absolute -top-32 -left-32 w-96 h-96 bg-amber-500/15 rounded-full blur-2xl pointer-events-none" />
      <div className="hidden md:block absolute -bottom-32 -right-32 w-96 h-96 bg-rose-500/15 rounded-full blur-2xl pointer-events-none" />
      <div className="hidden md:block absolute top-1/2 left-1/3 w-80 h-80 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-10 md:p-12 lg:p-14">
        {/* Left Column: Brand Story & Call to Actions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold tracking-widest uppercase text-amber-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Festive &amp; Luxury Apparel 2026</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
            Crafted With <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-amber-200 via-rose-200 to-amber-400 bg-clip-text text-transparent">
              Timeless Elegance
            </span>{" "}
            &amp; Everyday Comfort
          </h1>

          <p className="text-stone-300 text-sm sm:text-base md:text-lg leading-relaxed font-normal max-w-xl">
            From regal handcrafted Sherwanis and Italian-tailored Suits to exquisite festive Lehengas and vibrant Kidswear — explore authentic luxury fabrics curated for every celebration.
          </p>

          {/* Quick Collection CTAs */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/category/men"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-gray-950 font-extrabold rounded-2xl hover:bg-amber-100 hover:scale-[1.02] transition-all shadow-lg text-xs sm:text-sm"
            >
              <span>Explore Men</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/category/women"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl transition-all border border-white/20 text-xs sm:text-sm"
            >
              <span>Explore Women</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/category/kids"
              className="inline-flex items-center gap-2 px-5 py-3.5 bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white font-semibold rounded-2xl transition-all border border-white/10 text-xs sm:text-sm"
            >
              <span>Kids Special</span>
            </Link>
          </div>

          {/* Trust Metrics Strip */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-6 text-xs text-stone-400 font-medium">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>100% Verified Pure Fabrics</span>
            </div>
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" />
              <span>50,000+ Families Styled</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Easy 7-Day Doorstep Returns</span>
            </div>
          </div>
        </div>

        {/* Right Column: Fashion Model Lookbook Showcase */}
        <div className="lg:col-span-5 relative flex items-center justify-center pt-4 lg:pt-0">
          <div className="relative w-full max-w-[420px] aspect-[4/5] flex items-center justify-center">
            {/* Card 1: Men's Burgundy Suit (Left tilt) */}
            <div className="absolute -left-2 sm:left-0 top-6 w-[56%] aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-2 border-white/15 -rotate-6 transition-transform duration-500 hover:rotate-0 hover:z-20 hover:scale-105 bg-gray-900 group">
              <Image
                src="https://res.cloudinary.com/pngsnsex/image/upload/v1795869408/ma-baba-cloth-store/Products/1783435889508-400945533_ri2fak.jpg"
                alt="Men's Burgundy Wine Notch Lapel Suit"
                fill
                sizes="(max-width: 768px) 160px, 220px"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                priority
              />
              <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">Menswear</span>
                <p className="text-xs font-bold text-white truncate">Burgundy Wine Suit</p>
              </div>
            </div>

            {/* Card 2: Women's Rani Pink Lehenga (Center front prominent) */}
            <div className="relative z-10 w-[62%] aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-2 border-amber-300/40 rotate-2 transition-transform duration-500 hover:scale-105 hover:rotate-0 bg-gray-900 group">
              <Image
                src="https://res.cloudinary.com/pngsnsex/image/upload/v1784721611/ma-baba-cloth-store/Products/1784721609694-44663682.jpg"
                alt="Women's Rani Pink Embroidered Festive Lehenga"
                fill
                sizes="(max-width: 768px) 180px, 260px"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                priority
              />
              <div className="absolute top-2.5 right-2.5 bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                55% OFF
              </div>
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                <span className="text-[10px] font-bold text-rose-300 uppercase tracking-wider block">Womenswear</span>
                <p className="text-xs sm:text-sm font-extrabold text-white truncate">Rani Pink Festive Lehenga</p>
              </div>
            </div>

            {/* Card 3: Boys Royal Blue Indo-Western Kurta (Right bottom floating) */}
            <div className="absolute -right-2 sm:right-0 bottom-4 w-[50%] aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border-2 border-white/15 rotate-6 transition-transform duration-500 hover:rotate-0 hover:z-20 hover:scale-105 bg-gray-900 group">
              <Image
                src="https://res.cloudinary.com/pngsnsex/image/upload/v1792324505/ma-baba-cloth-store/Products/1792324502100-248602098.jpg"
                alt="Boys Royal Blue Asymmetric Indo-Western Kurta"
                fill
                sizes="(max-width: 768px) 140px, 190px"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                priority
              />
              <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                <span className="text-[9px] font-bold text-sky-300 uppercase tracking-wider block">Kidswear</span>
                <p className="text-[11px] font-bold text-white truncate">Indo-Western Kurta</p>
              </div>
            </div>

            {/* Floating Glassmorphism Micro-Tag */}
            <div className="absolute -bottom-4 left-4 z-20 px-3.5 py-1.5 rounded-full bg-slate-900/95 border border-white/20 text-white text-[11px] font-bold shadow-xl flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>Trending Collection 2026</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
