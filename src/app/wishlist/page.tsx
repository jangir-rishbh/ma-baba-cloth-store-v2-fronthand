"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  User,
  LogIn,
} from "lucide-react";
import WishlistItemCard from "@/components/wishlist/WishlistItemCard";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { useCart } from "@/components/providers/CartProvider";
import { getStoredUser, notifyCartChange } from "@/lib/auth";
import type { CartItem } from "@/lib/api";
import type { Product } from "@/types/product";

export default function WishlistPage() {
  const { wishlistItems, refreshWishlist, removeFromWishlist, loading } = useWishlist();
  const { addToCart } = useCart();
  const [addingId, setAddingId] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(10);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const user = getStoredUser();
    setIsLoggedIn(Boolean(user));

    const handleAuthChange = () => {
      setIsLoggedIn(Boolean(getStoredUser()));
    };
    window.addEventListener("auth-change", handleAuthChange);
    return () => window.removeEventListener("auth-change", handleAuthChange);
  }, []);

  // Scroll logic for lazy loading
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 500
      ) {
        setVisibleCount((prev) => prev + 5);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const visibleItems = wishlistItems.slice(0, visibleCount);

  const handleRemove = async (id: number) => {
    await removeFromWishlist(id);
  };

  const handleAddToCart = async (item: CartItem) => {
    const user = getStoredUser();
    if (!user) {
      window.location.href = "/login?redirect=/wishlist";
      return;
    }

    const rawProd =
      item.product ??
      (item.product_data && typeof item.product_data === "object"
        ? {
            name: String((item.product_data as Record<string, unknown>).name ?? ""),
            price: Number((item.product_data as Record<string, unknown>).price ?? 0),
            categoryId: Number((item.product_data as Record<string, unknown>).categoryId ?? 0),
            image: String((item.product_data as Record<string, unknown>).image ?? ""),
            rating: Number((item.product_data as Record<string, unknown>).rating ?? 0),
            isNew: Boolean(
              (item.product_data as Record<string, unknown>).isNew ??
                (item.product_data as Record<string, unknown>).is_new
            ),
          }
        : null);

    if (!rawProd?.name || !rawProd.image) return;

    setAddingId(item.id);
    const chosenColor = item.color || (item.product as any)?.color || (item.product_data as any)?.color;
    try {
      await addToCart({
        productId: item.product_id,
        variantId: item.variant_id || item.product_id,
        color: chosenColor || undefined,
        quantity: 1,
        product: {
          ...(rawProd as Product),
          color: chosenColor || undefined,
        },
      });
      notifyCartChange();
    } catch (error) {
      console.error("Failed to add to cart:", error);
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcfcfc] flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-orange-600 rounded-full animate-spin mb-4" />
          <p className="text-gray-500 font-medium animate-pulse">Loading your wishlist…</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn && wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#fcfcfc] px-4 py-16 flex items-center justify-center">
        <div className="max-w-md w-full text-center">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-100/50 border border-gray-100">
            <div className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-8">
              <User className="w-12 h-12 text-orange-600" />
            </div>
            <h1 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">
              Sign in to see your wishlist
            </h1>
            <p className="text-gray-500 mb-10 leading-relaxed text-lg">
              Save items you love and find them here anytime.
            </p>
            <div className="flex flex-col gap-4">
              <Link
                href="/login?redirect=/wishlist"
                className="inline-flex items-center justify-center gap-3 bg-gray-900 text-white px-10 py-5 rounded-2xl font-bold hover:bg-orange-600 transition-all duration-300"
              >
                Sign In
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 text-gray-500 hover:text-gray-900 font-bold"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to store
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc] pb-24">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-gray-50 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-900" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Your Wishlist</h1>
            <p className="text-sm text-gray-500 font-medium">
              {wishlistItems.length}{" "}
              {wishlistItems.length === 1 ? "saved item" : "saved items"}
            </p>
          </div>
          <Heart className="w-7 h-7 text-orange-600 ml-auto fill-orange-600" />
        </div>
      </div>

      {!isLoggedIn && wishlistItems.length > 0 && (
        <div className="bg-orange-50 border-b border-orange-100 py-2.5 px-4 text-center">
          <p className="text-xs sm:text-sm text-orange-800 font-medium flex items-center justify-center gap-2">
            <LogIn className="w-4 h-4 text-orange-600" />
            Wishlist saved locally.{" "}
            <Link href="/login?redirect=/wishlist" className="underline font-bold text-orange-900 hover:text-orange-700">
              Sign in
            </Link>{" "}
            to sync across devices.
          </p>
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-10">
        {wishlistItems.length === 0 ? (
          <div className="rounded-3xl bg-white shadow-sm border border-gray-100 overflow-hidden p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-orange-600">
              <Heart className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-black text-gray-900">Your wishlist is empty</h2>
            <p className="mt-4 text-gray-500">
              Tap the heart on products you love — they will show up here.
            </p>
            <Link
              href="/"
              className="mt-8 inline-block rounded-xl bg-gray-900 px-10 py-4 text-sm font-bold text-white hover:bg-orange-600 transition-all"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {visibleItems.map((item) => (
              <WishlistItemCard
                key={item.id}
                item={item}
                onRemove={handleRemove}
                onAddToCart={handleAddToCart}
                addingToCart={addingId === item.id}
              />
            ))}

            {visibleCount < wishlistItems.length && (
              <div className="py-8 text-center">
                <div className="inline-block w-8 h-8 border-4 border-gray-100 border-t-orange-600 rounded-full animate-spin"></div>
                <p className="text-gray-400 text-sm mt-2 font-medium">Loading more items...</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
