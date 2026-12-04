"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Tag, ChevronRight, Check, X } from "lucide-react";
import type { DeliveryCheckResult, PublicDeliveryConfig } from "@/lib/delivery";

interface CartOrderSummaryProps {
  subtotal: number;
  totalMrp?: number;
  itemCount: number;
  totalQuantity?: number;
  hasOutOfStockItems?: boolean;
  shippingFee?: number;
  hasExpressItem?: boolean;
  deliveryResult?: DeliveryCheckResult | null;
  deliveryConfig?: PublicDeliveryConfig | null;
  isLocationBlocked?: boolean;
}

function formatInr(val: number) {
  return Number(val || 0).toLocaleString("en-IN");
}

export default function CartOrderSummary({
  subtotal,
  totalMrp,
  itemCount,
  totalQuantity,
  hasOutOfStockItems,
  shippingFee: shippingFeeProp,
  hasExpressItem,
  deliveryResult = null,
  deliveryConfig = null,
  isLocationBlocked = false,
}: CartOrderSummaryProps) {
  const [showPromoInput, setShowPromoInput] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState("");

  const qty = totalQuantity !== undefined ? totalQuantity : itemCount;
  const mrpTotal = totalMrp && totalMrp > 0 ? totalMrp : subtotal;
  const orderDiscount = Math.max(0, mrpTotal - subtotal);

  // User requirement: Coupon discount is 0 for now
  const couponDiscount = 0;

  // Dynamic shipping fee computed from live deliveryCheck / publicConfig
  const shippingFee = shippingFeeProp !== undefined ? shippingFeeProp : 0;
  const codFeePreview = deliveryResult
    ? (deliveryResult.codAvailable ? Number(deliveryResult.codFee || 0) : 0)
    : (deliveryConfig?.codEnabled ? Number(deliveryConfig.codFee || 0) : 0);
  const codAvailable = deliveryResult
    ? deliveryResult.codAvailable
    : (deliveryConfig ? deliveryConfig.codEnabled : true);
  const totalAmount = Math.max(0, subtotal + shippingFee - couponDiscount);

  // Rewards calculation (e.g. ~2% points)
  const rewardPoints = Math.max(5, Math.round(totalAmount * 0.02));

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError("Enter a coupon code");
      return;
    }
    // Set code applied (discount kept at 0 as per current setup)
    setAppliedCode(code);
    setPromoError("");
    setPromoInput("");
  };

  const handleRemovePromo = () => {
    setAppliedCode(null);
    setPromoError("");
  };

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start space-y-4">
      {/* Loyalty / Rewards box */}
      <div className="border border-gray-200 bg-white p-4 text-center">
        <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full border border-amber-500/30 bg-amber-50 text-amber-700 font-serif font-bold text-sm">
          A
        </div>
        <p className="text-xs text-gray-700">
          You might earn <span className="font-bold text-gray-900">₹{rewardPoints}</span> worth points on this purchase.
        </p>
      </div>

      {/* Offer codes box */}
      <div className="border border-gray-200 bg-white">
        <button
          type="button"
          onClick={() => setShowPromoInput(!showPromoInput)}
          className="flex w-full items-center justify-between p-3.5 text-left transition hover:bg-gray-50"
        >
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-gray-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-800">
              OFFER CODES
            </span>
          </div>
          <ChevronRight
            className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
              showPromoInput ? "rotate-90" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {showPromoInput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-gray-100 p-3.5 pt-2"
            >
              {appliedCode ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-800">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Code <strong>{appliedCode}</strong> applied
                  </span>
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    className="text-emerald-700 hover:text-emerald-900"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoError("");
                    }}
                    placeholder="Enter Coupon Code"
                    className="flex-1 border border-gray-300 px-3 py-2 text-xs uppercase outline-none focus:border-gray-500"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="border border-gray-900 bg-gray-900 px-4 py-2 text-xs font-bold text-white uppercase hover:bg-gray-800"
                  >
                    Apply
                  </button>
                </div>
              )}
              {promoError && (
                <p className="mt-1 text-[11px] text-rose-500">{promoError}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Shipping Method box */}
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-800">
          SHIPPING METHOD
        </h3>
        <div className="border border-gray-200 bg-white p-3.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-gray-900">
              {isLocationBlocked
                ? "Unserviceable Pincode"
                : hasExpressItem
                  ? "Express Dispatch"
                  : deliveryResult?.zoneName
                    ? `Standard (${deliveryResult.zoneName})`
                    : "Standard Delivery"}
            </span>
            <span
              className={`font-bold ${
                isLocationBlocked
                  ? "text-rose-600"
                  : shippingFee === 0
                    ? "text-emerald-700"
                    : "text-gray-900"
              }`}
            >
              {isLocationBlocked ? "Blocked" : shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
            </span>
          </div>
          <p className={`mt-1 text-xs ${isLocationBlocked ? "text-rose-600 font-medium" : "text-gray-500"}`}>
            {isLocationBlocked
              ? deliveryResult?.message || "Delivery is not available to this pincode."
              : deliveryResult?.estimatedDeliveryRange
                ? `Est. delivery by ${deliveryResult.estimatedDeliveryRange}`
                : hasExpressItem
                  ? "Priority dispatch included"
                  : deliveryConfig
                    ? `Estimated delivery in ${deliveryConfig.defaultMinDays}-${deliveryConfig.defaultMaxDays} business days`
                    : "Estimated delivery calculated at checkout"}
          </p>
        </div>
      </div>

      {/* Order Details box */}
      <div className="border border-gray-200 bg-white p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-800">
          ORDER DETAILS
        </h3>
        <div className="space-y-2.5 text-xs sm:text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Total MRP</span>
            <span className="font-semibold text-gray-900">₹{formatInr(mrpTotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Order Discount</span>
            <span className="font-semibold text-gray-900">
              {orderDiscount > 0 ? `-₹${formatInr(orderDiscount)}` : "-₹0"}
            </span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Coupon Discount</span>
            <span className="font-semibold text-gray-900">-₹0</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Shipping Fee</span>
            <span className={`font-semibold ${shippingFee === 0 ? "text-emerald-700" : "text-gray-900"}`}>
              {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
            </span>
          </div>
          {!isLocationBlocked && (
            <div className="flex justify-between text-xs text-gray-500">
              <span>COD Option</span>
              <span className="font-medium text-gray-700">
                {!codAvailable
                  ? "Prepaid Only (COD off)"
                  : codFeePreview > 0
                    ? `+₹${codFeePreview} COD fee if chosen`
                    : "COD Available (Free)"}
              </span>
            </div>
          )}

          <div className="border-t border-gray-200 pt-2.5 flex justify-between text-gray-900 font-semibold text-sm">
            <span>Order Total</span>
            <span>₹{formatInr(totalAmount)}</span>
          </div>
          <div className="flex justify-between text-gray-900 font-bold text-sm sm:text-base pt-0.5">
            <span>Total Amount</span>
            <span>₹{formatInr(totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Continue Checkout Button */}
      {hasOutOfStockItems && (
        <p className="text-center text-xs font-semibold text-rose-600">
          Please remove out of stock item(s) to continue checkout.
        </p>
      )}
      {!hasOutOfStockItems && isLocationBlocked && (
        <p className="text-center text-xs font-semibold text-rose-600">
          Enter a serviceable pincode above (or change it at checkout) to proceed.
        </p>
      )}

      {hasOutOfStockItems || isLocationBlocked ? (
        <button
          type="button"
          disabled
          className="flex w-full items-center justify-center bg-gray-300 py-3.5 text-center text-sm font-bold uppercase tracking-wider text-gray-500 cursor-not-allowed shadow-xs"
        >
          CONTINUE CHECKOUT
        </button>
      ) : (
        <Link
          href="/checkout"
          className="flex w-full items-center justify-center bg-[#0066cc] py-3.5 text-center text-sm font-bold uppercase tracking-wider text-white shadow-xs transition hover:bg-[#0052a3]"
        >
          CONTINUE CHECKOUT
        </Link>
      )}
    </aside>
  );
}
