"use client";

import { motion } from "framer-motion";
import { MapPin, Package, Truck } from "lucide-react";

export default function CartDeliveryInfo() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm shadow-gray-100/60 sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Truck className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-900">Delivery Details</h3>
          <p className="text-xs text-gray-500">Free delivery on this order</p>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="Enter pincode"
            className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition-all duration-200 placeholder:text-gray-400 focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100"
          />
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          className="rounded-xl border border-gray-900 bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-orange-600 sm:flex-shrink-0"
        >
          Check
        </motion.button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl bg-gray-50/80 p-3">
          <Package className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500" />
          <div>
            <p className="text-xs font-semibold text-gray-900">Standard Delivery</p>
            <p className="text-[11px] text-gray-500">Estimated 3–5 business days</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl bg-emerald-50/60 p-3">
          <Truck className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
          <div>
            <p className="text-xs font-semibold text-emerald-900">Express available</p>
            <p className="text-[11px] text-emerald-700">1–2 days at checkout</p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
