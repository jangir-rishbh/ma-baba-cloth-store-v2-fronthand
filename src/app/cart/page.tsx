"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  ArrowRight,
  User,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import CartItemCard from "@/components/cart/CartItemCard";
import CartDeliveryInfo from "@/components/cart/CartDeliveryInfo";
import CartOrderSummary from "@/components/cart/CartOrderSummary";
import { getStoredUser, notifyCartChange } from "@/lib/auth";
import { getCart, removeFromCart, updateCartQuantity, CartItem } from "@/lib/api";

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(10);

  const fetchCart = async (userId: number) => {
    try {
      const res = await getCart(userId);
      if (res.success && res.data) {
        setCartItems(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setIsLoggedIn(true);
      fetchCart(user.id);
    } else {
      setIsLoggedIn(false);
      setLoading(false);
    }
  }, []);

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

  const handleRemove = async (id: number) => {
    try {
      const res = await removeFromCart(id);
      if (res.success) {
        setCartItems(cartItems.filter((item) => item.id !== id));
        notifyCartChange();
      }
    } catch (error) {
      console.error("Failed to remove item:", error);
    }
  };

  const handleUpdateQuantity = async (id: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      const res = await updateCartQuantity(id, newQuantity);
      if (res.success) {
        setCartItems(
          cartItems.map((item) =>
            item.id === id ? { ...item, quantity: newQuantity } : item
          )
        );
        notifyCartChange();
      }
    } catch (error) {
      console.error("Failed to update quantity:", error);
    }
  };

  const subtotal = cartItems.reduce(
    (acc, item) => acc + (item.product?.price || 0) * (item.quantity ?? 1),
    0
  );

  const visibleItems = cartItems.slice(0, visibleCount);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa]">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center"
        >
          <div className="mb-4 h-11 w-11 animate-spin rounded-full border-[3px] border-gray-200 border-t-orange-600" />
          <p className="text-sm font-medium text-gray-500">Loading your cart...</p>
        </motion.div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa] px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md text-center"
        >
          <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-xl shadow-gray-200/40 sm:p-10">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-orange-50">
              <User className="h-10 w-10 text-orange-600" />
            </div>
            <h1 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">
              Your Cart Awaits
            </h1>
            <p className="mb-8 text-sm leading-relaxed text-gray-500">
              Sign in to sync your bag across devices and checkout faster.
            </p>
            <div className="flex flex-col gap-3">
              <motion.div whileTap={{ scale: 0.98 }}>
                <Link
                  href="/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-8 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:bg-orange-600"
                >
                  Sign In Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-gray-500 transition-colors duration-200 hover:text-gray-900"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Shopping
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] pb-28 lg:pb-16">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-xl p-2 text-gray-900 transition-colors duration-200 hover:bg-gray-100"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
                Shopping Bag
              </h1>
              <p className="text-xs font-medium text-gray-500 sm:text-sm">
                {cartItems.length}{" "}
                {cartItems.length === 1 ? "item" : "items"}
                {cartItems.length > 0 && " · Free delivery"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span className="hidden text-xs font-semibold text-emerald-700 sm:inline">
              Secure
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-7xl px-4 sm:mt-8 sm:px-6 lg:px-8">
        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-lg"
          >
            <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white px-6 py-14 text-center shadow-lg shadow-gray-200/30 sm:px-10 sm:py-16">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-gray-50 to-gray-100"
              >
                <ShoppingBag className="h-14 w-14 text-gray-300" />
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                  className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-orange-500 shadow-md"
                >
                  <span className="text-xs font-bold text-white">0</span>
                </motion.span>
              </motion.div>

              <h2 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">
                Your bag is empty
              </h2>
              <p className="mb-2 text-sm leading-relaxed text-gray-500">
                Looks like you haven&apos;t added anything yet.
              </p>
              <p className="mb-8 flex items-center justify-center gap-1.5 text-xs text-gray-400">
                <Sparkles className="h-3.5 w-3.5 text-orange-400" />
                Discover trending styles below
              </p>

              <motion.div whileTap={{ scale: 0.98 }}>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-8 py-3.5 text-sm font-bold text-white shadow-md transition-all duration-300 hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-200/30"
                >
                  Start Shopping
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>

              <div className="mt-10 grid grid-cols-3 gap-3 border-t border-gray-100 pt-8">
                {["Free Delivery", "Easy Returns", "Secure Pay"].map((label) => (
                  <div key={label} className="text-center">
                    <p className="text-[11px] font-semibold text-gray-700">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Cart items column */}
            <div className="flex flex-col gap-4 lg:col-span-8 lg:gap-5">
              <AnimatePresence mode="popLayout">
                <div className="flex flex-col gap-3">
                  {visibleItems.map((item, index) => (
                    <CartItemCard
                      key={item.id}
                      item={item}
                      index={index}
                      onRemove={handleRemove}
                      onUpdateQuantity={handleUpdateQuantity}
                    />
                  ))}
                </div>
              </AnimatePresence>

              {visibleCount < cartItems.length && (
                <div className="py-6 text-center">
                  <div className="mx-auto inline-block h-7 w-7 animate-spin rounded-full border-[3px] border-gray-100 border-t-orange-600" />
                  <p className="mt-2 text-xs font-medium text-gray-400">
                    Loading more items...
                  </p>
                </div>
              )}

              <CartDeliveryInfo />

              {/* Secure checkout — mobile/tablet inline */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 lg:hidden"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-emerald-900">
                    100% Secure Checkout
                  </h4>
                  <p className="text-xs text-emerald-700">
                    Your transaction is encrypted and safe.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Order summary sidebar */}
            <div className="lg:col-span-4">
              <CartOrderSummary subtotal={subtotal} itemCount={cartItems.length} />
            </div>
          </div>
        )}
      </main>

      {/* Mobile sticky checkout bar */}
      <AnimatePresence>
        {cartItems.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 px-4 py-3 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
                  Total
                </p>
                <p className="text-lg font-bold text-gray-900">
                  ₹{subtotal.toLocaleString("en-IN")}
                </p>
              </div>
              <motion.div whileTap={{ scale: 0.97 }} className="flex-1 max-w-[200px]">
                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-3 text-sm font-bold text-white transition-colors duration-300 hover:bg-orange-600"
                >
                  Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
