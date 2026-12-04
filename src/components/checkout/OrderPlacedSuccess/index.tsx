"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { CheckCircle2, Package, Sparkles, ArrowRight, Home, Calendar, MapPin } from "lucide-react";
import type { PaymentMethod } from "@/types/order";

type Props = {
  orderId: string | number;
  totalAmount: number;
  itemCount: number;
  paymentMethod: PaymentMethod;
  customerName?: string;
  estimatedDelivery?: string | null;
  deliveryLocation?: string | null;
};

export default function OrderPlacedSuccess({
  orderId,
  totalAmount,
  itemCount,
  paymentMethod,
  customerName,
  estimatedDelivery,
  deliveryLocation,
}: Props) {
  const shortId = orderId.toString();
  const isPaid = paymentMethod === "razorpay";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-emerald-950/40 backdrop-blur-md"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl shadow-emerald-900/20"
      >
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500" />
        <div className="absolute inset-x-0 top-0 h-32 opacity-30 bg-[radial-gradient(circle_at_30%_20%,white_0%,transparent_50%)]" />

        <div className="relative px-6 pt-10 pb-8 sm:px-8 sm:pb-10 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 18, delay: 0.15 }}
            className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-lg shadow-emerald-500/30 ring-4 ring-emerald-100"
          >
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.35, type: "spring", stiffness: 300 }}
            >
              <CheckCircle2 className="h-11 w-11 text-emerald-500" strokeWidth={2.5} />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-emerald-700">
              <Sparkles className="h-3 w-3" />
              {isPaid ? "Payment successful" : "Order confirmed"}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              Order Placed!
            </h1>

            {customerName ? (
              <p className="mt-2 text-sm text-gray-500">
                Thank you, <span className="font-semibold text-gray-800">{customerName}</span>
              </p>
            ) : (
              <p className="mt-2 text-sm text-gray-500">Your order has been confirmed</p>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="mt-6 rounded-2xl border border-emerald-100 bg-gradient-to-b from-emerald-50/80 to-green-50/50 p-5 text-left space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700/80">Order ID</span>
              <span className="font-mono text-sm font-bold text-emerald-800">#{shortId}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700/80">Items</span>
              <span className="text-sm font-bold text-gray-900">{itemCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700/80">
                {isPaid ? "Total paid" : "Total amount"}
              </span>
              <span className="text-lg font-black text-emerald-700">{totalAmount ? `₹${totalAmount.toLocaleString("en-IN")}` : "₹0"}</span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-emerald-100">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700/80">Payment</span>
              <span className="inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                {isPaid ? "Paid online" : "Cash on delivery"}
              </span>
            </div>
            {estimatedDelivery && (
              <div className="flex items-center justify-between pt-1 border-t border-emerald-100 gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700/80 inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Est. Delivery
                </span>
                <span className="text-xs font-black text-emerald-900 text-right">{estimatedDelivery}</span>
              </div>
            )}
            {deliveryLocation && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700/80 inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  Deliver To
                </span>
                <span className="text-xs font-semibold text-gray-800 text-right truncate max-w-[190px]">{deliveryLocation}</span>
              </div>
            )}
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500"
          >
            <Package className="h-4 w-4 text-emerald-500" />
            We&apos;ll notify you when your order ships
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-7 flex flex-col sm:flex-row gap-3"
          >
            <Link
              href="/orders"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-700 transition-colors"
            >
              View my orders
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-emerald-200 bg-white px-5 py-3.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50 transition-colors"
            >
              <Home className="h-4 w-4" />
              Continue shopping
            </Link>
          </motion.div>
        </div>

        <motion.div
          className="absolute -left-4 top-24 h-24 w-24 rounded-full bg-emerald-400/20 blur-2xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -right-4 bottom-12 h-20 w-20 rounded-full bg-teal-400/20 blur-2xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </motion.div>
  );
}
