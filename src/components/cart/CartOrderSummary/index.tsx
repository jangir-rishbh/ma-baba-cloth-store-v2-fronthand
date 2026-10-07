"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BadgePercent,
  Check,
  ShieldCheck,
  Tag,
  Truck,
  X,
} from "lucide-react";

interface CartOrderSummaryProps {
  subtotal: number;
  itemCount: number;
}

const PROMO_CODES: Record<string, number> = {
  SAVE10: 10,
  WELCOME15: 15,
  FLAT20: 20,
};

export default function CartOrderSummary({
  subtotal,
  itemCount,
}: CartOrderSummaryProps) {
  const [promoInput, setPromoInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState("");

  const discountPercent = appliedCode ? PROMO_CODES[appliedCode] ?? 0 : 0;
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const shipping = 0;
  const total = Math.max(0, subtotal - discountAmount + shipping);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError("Enter a promo code");
      return;
    }
    if (PROMO_CODES[code]) {
      setAppliedCode(code);
      setPromoError("");
      setPromoInput("");
    } else {
      setPromoError("Invalid promo code");
      setAppliedCode(null);
    }
  };

  const handleRemovePromo = () => {
    setAppliedCode(null);
    setPromoError("");
  };

  return (
    <motion.aside
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, delay: 0.1 }}
      className="lg:sticky lg:top-24 lg:self-start"
    >
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg shadow-gray-200/40">
        <div className="border-b border-gray-100 px-5 py-4 sm:px-6 sm:py-5">
          <h2 className="text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
            Order Summary
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
          </p>
        </div>

        {/* Promo code */}
        <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
          <div className="mb-2.5 flex items-center gap-2">
            <Tag className="h-4 w-4 text-orange-600" />
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
              Apply Promo Code
            </span>
          </div>

          <AnimatePresence mode="wait">
            {appliedCode ? (
              <motion.div
                key="applied"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5"
              >
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span className="text-sm font-semibold text-emerald-800">
                    {appliedCode} applied
                  </span>
                  <span className="text-xs text-emerald-600">
                    −{discountPercent}%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemovePromo}
                  className="rounded-lg p-1 text-emerald-600 transition-colors hover:bg-emerald-100"
                  aria-label="Remove promo"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="input"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value);
                    setPromoError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleApplyPromo()}
                  placeholder="e.g. SAVE10"
                  className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2.5 text-sm uppercase outline-none transition-all duration-200 placeholder:normal-case placeholder:text-gray-400 focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100"
                />
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={handleApplyPromo}
                  className="flex-shrink-0 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-900 transition-all duration-200 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
                >
                  Apply
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
          {promoError && (
            <p className="mt-2 text-xs text-rose-500">{promoError}</p>
          )}
          <p className="mt-2 text-[10px] text-gray-400">
            Try SAVE10, WELCOME15, or FLAT20
          </p>
        </div>

        {/* Price breakdown */}
        <div className="space-y-3 px-5 py-4 sm:px-6">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-semibold text-gray-900">
              ₹{subtotal.toLocaleString("en-IN")}
            </span>
          </div>

          <AnimatePresence>
            {discountAmount > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex justify-between text-sm"
              >
                <span className="flex items-center gap-1 text-emerald-600">
                  <BadgePercent className="h-3.5 w-3.5" />
                  Discount
                </span>
                <span className="font-semibold text-emerald-600">
                  −₹{discountAmount.toLocaleString("en-IN")}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-between border-b border-gray-100 pb-3 text-sm">
            <span className="flex items-center gap-1.5 text-gray-500">
              Shipping
              <Truck className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Free
            </span>
          </div>

          <div className="flex items-end justify-between pt-1">
            <span className="text-base font-bold text-gray-900">Total</span>
            <span className="text-2xl font-bold tracking-tight text-gray-900 sm:text-[28px]">
              ₹{total.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* Actions — desktop */}
        <div className="hidden space-y-2.5 border-t border-gray-100 px-5 py-4 sm:block sm:px-6 sm:py-5">
          <motion.div whileTap={{ scale: 0.98 }}>
            <Link
              href="/checkout"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-3.5 text-sm font-bold text-white shadow-md shadow-gray-300/30 transition-all duration-300 hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-200/40"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
          <Link
            href="/"
            className="flex w-full items-center justify-center py-2.5 text-xs font-semibold text-gray-500 transition-colors duration-200 hover:text-gray-900"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Offer banner */}
        <div className="mx-5 mb-5 rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50 px-4 py-3 sm:mx-6">
          <p className="text-center text-xs text-orange-800">
            <span className="font-bold">FREE SHIPPING</span> on all orders today
          </p>
        </div>

        <div className="flex items-center gap-2 border-t border-gray-100 px-5 py-3 text-[11px] text-gray-500 sm:px-6">
          <ShieldCheck className="h-4 w-4 flex-shrink-0 text-emerald-500" />
          <span>Secure checkout · 100% payment protection</span>
        </div>
      </div>
    </motion.aside>
  );
}
