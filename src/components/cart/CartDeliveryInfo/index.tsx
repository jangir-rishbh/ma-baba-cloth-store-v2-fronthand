"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, MapPin, Package, Truck, Zap } from "lucide-react";

interface CartDeliveryInfoProps {
  isFreeDelivery?: boolean;
  shippingFee?: number;
  hasExpress?: boolean;
}

export default function CartDeliveryInfo({
  isFreeDelivery = false,
  shippingFee = 0,
  hasExpress = false,
}: CartDeliveryInfoProps) {
  const [pincode, setPincode] = useState("");
  const [pinStatus, setPinStatus] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const handleCheckPincode = () => {
    const clean = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(clean)) {
      setPinStatus({
        valid: false,
        message: "Please enter a valid 6-digit Indian pincode.",
      });
      return;
    }
    // Metro prefixes (Delhi/Mumbai/Bengaluru/Chennai/Kolkata/Hyderabad hubs)
    const isMetro = /^(11|40|56|60|70|50)/.test(clean);
    const windowDays = hasExpress
      ? isMetro
        ? "1–2 business days (Express Dispatch)"
        : "2–3 business days (Express Dispatch)"
      : isMetro
        ? "2–3 business days"
        : "4–5 business days";
    setPinStatus({
      valid: true,
      message: `Delivery available to ${clean} · Estimated ${windowDays}`,
    });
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
            {isFreeDelivery || shippingFee === 0
              ? "Free delivery on this order"
              : `Standard ₹${shippingFee} delivery · Add 1 more item for Free Delivery`}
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
              if (pinStatus) setPinStatus(null);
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
          whileTap={{ scale: 0.97 }}
          onClick={handleCheckPincode}
          className="rounded-xl border border-gray-900 bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-600 sm:flex-shrink-0"
        >
          Check
        </motion.button>
      </div>

      {pinStatus && (
        <div
          className={`mb-4 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
            pinStatus.valid
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {pinStatus.valid ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>{pinStatus.message}</span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl bg-gray-50/80 p-3">
          <Package className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500" />
          <div>
            <p className="text-xs font-semibold text-gray-900">
              {isFreeDelivery || shippingFee === 0 ? "Free Standard Delivery" : "Standard Delivery (₹50)"}
            </p>
            <p className="text-[11px] text-gray-500">Estimated 3–5 business days</p>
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
              {hasExpress ? "Express Dispatch Active" : "Pan-India Dispatch"}
            </p>
            <p className={`text-[11px] ${hasExpress ? "text-amber-700" : "text-emerald-700"}`}>
              {hasExpress ? "Priority 24h dispatch included" : "Insured & tracked shipping"}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
