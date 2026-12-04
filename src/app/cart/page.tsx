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
  LogIn,
  Heart,
  ChevronRight,
} from "lucide-react";
import CartItemCard from "@/components/cart/CartItemCard";
import CartDeliveryInfo from "@/components/cart/CartDeliveryInfo";
import CartOrderSummary from "@/components/cart/CartOrderSummary";
import { getStoredUser } from "@/lib/auth";
import { useCart } from "@/components/providers/CartProvider";
import {
  fetchPublicDeliveryConfig,
  type DeliveryCheckResult,
  type PublicDeliveryConfig,
} from "@/lib/delivery";

export default function CartPage() {
  const { cartItems, loading, updateQuantity, removeFromCart } = useCart();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [visibleCount, setVisibleCount] = useState(10);
  const [deliveryConfig, setDeliveryConfig] = useState<PublicDeliveryConfig | null>(null);
  const [pinCheckResult, setPinCheckResult] = useState<DeliveryCheckResult | null>(null);

  useEffect(() => {
    let alive = true;
    fetchPublicDeliveryConfig().then((cfg) => {
      if (alive && cfg) setDeliveryConfig(cfg);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const user = getStoredUser();
    setIsLoggedIn(!!user);

    const handleAuthChange = () => {
      setIsLoggedIn(!!getStoredUser());
    };
    window.addEventListener("auth-change", handleAuthChange);
    return () => window.removeEventListener("auth-change", handleAuthChange);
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
    await removeFromCart(id);
  };

  const handleUpdateQuantity = async (id: number, newQuantity: number) => {
    await updateQuantity(id, newQuantity);
  };

  const totalQuantity = cartItems.reduce(
    (acc, item) => acc + (item.quantity ?? 1),
    0
  );

  const subtotal = cartItems.reduce(
    (acc, item) =>
      acc +
      Number(item.variant?.price ?? item.product?.price ?? 0) *
        (item.quantity ?? 1),
    0
  );

  const totalMrp = cartItems.reduce((acc, item) => {
    const itemMrp = Number(
      item.variant?.mrp ||
        item.product?.mrp ||
        item.variant?.price ||
        item.product?.price ||
        0
    );
    return acc + itemMrp * (item.quantity ?? 1);
  }, 0);

  const hasFreeDeliveryItem = cartItems.some((item: any) => {
    const p = item?.product || item?.variant?.product;
    const sc = String(p?.shipping?.shippingClass || p?.shippingClass || "").toLowerCase();
    return Boolean(p?.isFreeDelivery || p?.shipping?.isFreeDelivery || sc === "free shipping");
  });
  const hasExpressItem = cartItems.some((item: any) => {
    const p = item?.product || item?.variant?.product;
    const sc = String(p?.shipping?.shippingClass || p?.shippingClass || "").toLowerCase();
    return sc === "express";
  });
  const respectProdFree = Boolean(deliveryConfig?.respectProductFreeShipping);
  const baseShippingFee = Number(deliveryConfig?.baseShippingFee ?? 50);
  const freeMinQty = Number(deliveryConfig?.freeDeliveryMinQty ?? 2);
  const freeMinOrder = Number(deliveryConfig?.freeDeliveryMinOrder ?? 0);
  const qualifiesFallbackFree =
    totalQuantity === 0 ||
    (freeMinQty > 0 && totalQuantity >= freeMinQty) ||
    (freeMinOrder > 0 && subtotal >= freeMinOrder) ||
    (respectProdFree && hasFreeDeliveryItem);
  const fallbackShippingFee = qualifiesFallbackFree ? 0 : baseShippingFee;
  const shippingFee = pinCheckResult?.serviceable
    ? Number(pinCheckResult.shippingFee ?? 0)
    : fallbackShippingFee;
  const isLocationBlocked = Boolean(pinCheckResult && !pinCheckResult.serviceable);
  const effectiveExpress = pinCheckResult?.serviceable
    ? Boolean(pinCheckResult.isExpress)
    : hasExpressItem;
  const totalAmount = Math.max(0, subtotal + shippingFee);

  const hasOutOfStockItems = cartItems.some((item) => {
    const stock =
      (item as any)?.stock !== undefined
        ? Number((item as any).stock)
        : (item.variant as any)?.stock !== undefined
        ? Number((item.variant as any).stock)
        : Number(item.product?.stock ?? 10);
    return (item as any)?.is_out_of_stock === true || stock <= 0;
  });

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

  // If user is not logged in, enforce sign-in gate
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
              Please sign in to view your bag and checkout.
            </p>
            <div className="flex flex-col gap-3">
              <motion.div whileTap={{ scale: 0.98 }}>
                <Link
                  href="/login?redirect=/cart"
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
                My Shopping Bag ({totalQuantity} {totalQuantity === 1 ? "Item" : "Items"})
              </h1>
              <p className="text-xs font-medium text-gray-500 sm:text-sm">
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
                {shippingFee === 0 && totalQuantity > 1 && " · Free delivery"}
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
          <div>
            <h1 className="mb-4 text-base font-bold text-gray-900 sm:text-lg">
              My Shopping Bag ({totalQuantity} {totalQuantity === 1 ? "Item" : "Items"})
            </h1>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Cart items column */}
              <div className="flex flex-col gap-4 lg:col-span-8">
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

                {/* Delivery & Pincode availability */}
                <CartDeliveryInfo
                  isFreeDelivery={shippingFee === 0}
                  shippingFee={shippingFee}
                  hasExpress={effectiveExpress}
                  productIds={cartItems.map((c) => Number(c.product_id)).filter((n) => n > 0)}
                  subtotal={subtotal}
                  totalQty={totalQuantity}
                  deliveryConfig={deliveryConfig}
                  onDeliveryResult={setPinCheckResult}
                />

                {/* Add More From Wishlist Card */}
                <Link
                  href="/wishlist"
                  className="flex items-center justify-between border border-gray-200 bg-white p-4 transition-colors hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <Heart className="h-5 w-5 text-gray-400" />
                    <span className="text-sm font-semibold text-gray-800">
                      Add More From Wishlist
                    </span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>

                {/* Secure checkout info */}
                <div className="flex items-center gap-3 border border-emerald-100 bg-emerald-50/50 p-4">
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
                </div>
              </div>

              {/* Order summary sidebar */}
              <div className="lg:col-span-4">
                <CartOrderSummary
                  subtotal={subtotal}
                  totalMrp={totalMrp}
                  itemCount={cartItems.length}
                  totalQuantity={totalQuantity}
                  hasOutOfStockItems={hasOutOfStockItems}
                  shippingFee={shippingFee}
                  hasExpressItem={effectiveExpress}
                  deliveryResult={pinCheckResult}
                  deliveryConfig={deliveryConfig}
                  isLocationBlocked={isLocationBlocked}
                />
              </div>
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
                  ₹{totalAmount.toLocaleString("en-IN")}
                </p>
              </div>
              <motion.div whileTap={{ scale: 0.97 }} className="flex-1 max-w-[200px]">
                {hasOutOfStockItems || isLocationBlocked ? (
                  <button
                    type="button"
                    disabled
                    className="flex w-full items-center justify-center gap-2 bg-gray-300 py-3 text-sm font-bold uppercase tracking-wider text-gray-500 cursor-not-allowed"
                  >
                    {hasOutOfStockItems ? "Out of Stock" : "Unavailable"}
                  </button>
                ) : (
                  <Link
                    href="/checkout"
                    className="flex w-full items-center justify-center gap-2 bg-[#0066cc] py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors duration-300 hover:bg-[#0052a3]"
                  >
                    Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
