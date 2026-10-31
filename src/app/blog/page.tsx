import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Clock, Tag, ArrowRight } from "lucide-react";

// Next.js ISR: Revalidate blog listing at most once every 1 hour (3,600 seconds)
export const revalidate = 3600;

const BLOG_POSTS = [
  {
    id: 1,
    title: "The Ultimate Linen & Cotton Care Guide: Make Your Garments Last a Lifetime",
    excerpt: "Learn the essential washing, drying, and ironing techniques to preserve fabric weave, color depth, and natural softness.",
    category: "Fabric Care",
    readTime: "4 min read",
    date: "Oct 28, 2026",
    image: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 2,
    title: "Festive Elegance: How to Style Traditional & Contemporary Ethnic Wear",
    excerpt: "Discover modern ways to pair classic kurtas, handcrafted jackets, and statement footwear for ceremonies and family gatherings.",
    category: "Style Trends",
    readTime: "6 min read",
    date: "Oct 25, 2026",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 3,
    title: "Building an All-Weather Capsule Wardrobe with Essential Basics",
    excerpt: "Why 10 well-fitted, timeless garments will always outperform an overflowing closet of fast fashion.",
    category: "Capsule Wardrobe",
    readTime: "5 min read",
    date: "Oct 20, 2026",
    image: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?q=80&w=800&auto=format&fit=crop",
  },
  {
    id: 4,
    title: "Behind the Seams: The Artisan Weavers Preserving Heritage Textures",
    excerpt: "A look inside the regional handloom clusters partnering with Ma Baba Cloth Store to bring authentic textiles to your doorstep.",
    category: "Our Heritage",
    readTime: "7 min read",
    date: "Oct 15, 2026",
    image: "https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800&auto=format&fit=crop",
  },
];

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] pb-24">
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-800" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">The Ma Baba Journal</h1>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              Style guides, textile craftsmanship & wardrobe tips
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all group flex flex-col"
            >
              <div className="relative h-56 sm:h-64 overflow-hidden bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-orange-600" />
                  {post.category}
                </span>
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs text-gray-400 font-medium mb-3">
                    <span>{post.date}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTime}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 mb-3 group-hover:text-orange-600 transition-colors leading-snug">
                    {post.title}
                  </h2>
                  <p className="text-gray-600 text-sm leading-relaxed mb-6">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900 flex items-center gap-1 group-hover:text-orange-600 transition-colors">
                    Read Article <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

