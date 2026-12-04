"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, MapPin, Package, Truck, Zap, Loader2 } from "lucide-react";
import {
  checkDeliveryServiceability,
  type DeliveryCheckResult,
  type PublicDeliveryConfig,
} from "@/lib/delivery";

interface CartDeliveryInfoProps {
  isFreeDelivery?: boolean;
  shippingFee?: number;
  hasExpress?: boolean;
  productIds?: number[];
  subtotal?: number;
  totalQty?: number;
  deliveryConfig?: PublicDeliveryConfig | null;
  onDeliveryResult?: (res: DeliveryCheckResult | null) => void;
}

export default function CartDeliveryInfo({
  isFreeDelivery = false,
  shippingFee = 0,
  hasExpress = false,
  productIds = [],
  subtotal = 0,
  totalQty = 1,
  deliveryConfig = null,
  onDeliveryResult,
}: CartDeliveryInfoProps) {
  const [pincode, setPincode] = useState("");
  const [checking, setChecking] = useState(false);
  const [pinResult, setPinResult] = useState<DeliveryCheckResult | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);
  const productIdsKey = productIds.join(",");

  const runCheck = async (targetPin: string) => {
    const clean = targetPin.trim();
    if (!/^[1-9][0-9]{5}$/.test(clean)) {
      setPinResult(null);
      onDeliveryResult?.(null);
      setPinError("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    setChecking(true);
    setPinError(null);
    try {
      const data = await checkDeliveryServiceability({
        pincode: clean,
        productIds,
        subtotal,
        totalQty,
      });
      setPinResult(data);
      onDeliveryResult?.(data);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("mb_last_pincode", clean);
        } catch {
          // ignore
        }
      }
    } catch (err) {
      setPinResult(null);
      onDeliveryResult?.(null);
      setPinError(err instanceof Error ? err.message : "Unable to check pincode");
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem("mb_last_pincode") || "";
      if (/^[1-9][0-9]{5}$/.test(saved)) {
        setPincode(saved);
        runCheck(saved);
      }
    } catch {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, totalQty, productIdsKey]);

  const handleCheckPincode = () => {
    runCheck(pincode);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm shadow-gray-100/60 sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            isFreeDelivery || shippingFee === 0
              ? "bg-emerald-50 text-emerald-600"
              : "bg-orange-50 text-orange-600"
          }`}
        >
          <Truck className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900">Delivery Details</h3>
          <p className="text-xs text-gray-500">
            {(() => {
              const activeMinQty = pinResult?.serviceable
                ? Number(pinResult.freeDeliveryMinQty ?? 0)
                : Number(deliveryConfig?.freeDeliveryMinQty ?? 0);
              if (pinResult && !pinResult.serviceable) {
                return "Delivery unavailable for selected pincode";
              }
              if (isFreeDelivery || shippingFee === 0) {
                return "Free delivery on this order";
              }
              if (activeMinQty > totalQty) {
                return `Standard ₹${shippingFee} delivery · Add ${activeMinQty - totalQty} more item(s) for Free Delivery`;
              }
              if (!pinResult && deliveryConfig && deliveryConfig.freeDeliveryMinOrder > subtotal) {
                return `Standard ₹${shippingFee} delivery · Add ₹${Math.ceil(deliveryConfig.freeDeliveryMinOrder - subtotal)} more for Free Delivery`;
              }
              return `Standard ₹${shippingFee} delivery`;
            })()}
          </p>
        </div>
      </div>

      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
              onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
              setPincode(digits);
              if (pinResult) {
                setPinResult(null);
                onDeliveryResult?.(null);
              }
              if (pinError) setPinError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleCheckPincode();
              }
            }}
            placeholder="Enter 6-digit pincode"
            className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition-all duration-200 placeholder:text-gray-400 focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100"
          />
        </div>
        <motion.button
          type="button"
          disabled={checking}
          whileTap={{ scale: 0.97 }}
          onClick={handleCheckPincode}
          className="rounded-xl border border-gray-900 bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-600 disabled:opacity-60 sm:flex-shrink-0 inline-flex items-center justify-center gap-1.5"
        >
          {checking && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Check
        </motion.button>
      </div>

      {pinError && (
        <div className="mb-4 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{pinError}</span>
        </div>
      )}

      {pinResult && (
        <div
          className={`mb-4 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
            pinResult.serviceable
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {pinResult.serviceable ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>
            {pinResult.serviceable
              ? `${pinResult.message} · ${pinResult.shippingFee === 0 ? "Free Delivery" : `Shipping ₹${pinResult.shippingFee}`} · ${
                  pinResult.codAvailable
                    ? Number(pinResult.codFee || 0) > 0
                      ? `COD Available (+₹${pinResult.codFee} fee)`
                      : "COD Available"
                    : pinResult.codUnavailableReason || "Prepaid Only"
                }`
              : pinResult.message}
          </span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl bg-gray-50/80 p-3">
          <Package className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500" />
          <div>
            <p className="text-xs font-semibold text-gray-900">
              {isFreeDelivery || shippingFee === 0 ? "Free Standard Delivery" : `Delivery Fee ₹${shippingFee}`}
            </p>
            <p className="text-[11px] text-gray-500">
              {pinResult?.serviceable && pinResult.estimatedDeliveryRange
                ? `Est. ${pinResult.estimatedDeliveryRange}`
                : "Check pincode for exact date"}
            </p>
          </div>
        </div>
        <div
          className={`flex items-start gap-3 rounded-xl p-3 ${
            hasExpress ? "bg-amber-50/80 border border-amber-100" : "bg-emerald-50/60"
          }`}
        >
          {hasExpress ? (
            <Zap className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
          ) : (
            <Truck className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
          )}
          <div>
            <p className={`text-xs font-semibold ${hasExpress ? "text-amber-900" : "text-emerald-900"}`}>
              {hasExpress ? "Express Dispatch Active" : "Tracked Courier Delivery"}
            </p>
            <p className={`text-[11px] ${hasExpress ? "text-amber-700" : "text-emerald-700"}`}>
              {hasExpress ? "Priority dispatch included" : "Verified location-wise ETA"}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
