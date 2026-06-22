"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  Package,
  Truck,
  CreditCard,
  Calendar,
  ExternalLink,
  Banknote,
} from "lucide-react";
import { getStoredUser } from "@/lib/auth";
import { getMyOrders } from "@/lib/orders";
import type { Order, OrderProduct } from "@/types/order";

function OrdersSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-2xl border border-gray-100 bg-white p-5 animate-pulse">
          <div className="flex gap-4">
            <div className="h-24 w-20 rounded-xl bg-gray-100" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-2/3 rounded bg-gray-100" />
              <div className="h-3 w-1/3 rounded bg-gray-100" />
              <div className="h-3 w-1/2 rounded bg-gray-100" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function statusBadge(type: "Payment" | "Order", label: string, tone: "green" | "yellow" | "red" | "blue" | "purple" | "indigo" | "orange" | "gray") {
  const tones = {
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    yellow: "bg-amber-50 text-amber-700 border-amber-100",
    red: "bg-rose-50 text-rose-700 border-rose-100",
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    purple: "bg-purple-50 text-purple-700 border-purple-100",
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
    gray: "bg-slate-50 text-slate-600 border-slate-100",
  };
  
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
        {type}:
      </span>
      <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold ${tones[tone]}`}>
        {label}
      </span>
    </div>
  );
}

function paymentTone(status: string): "green" | "yellow" | "red" | "gray" {
  if (!status) return "gray";
  const s = status.toLowerCase();
  if (s === "paid") return "green";
  if (s === "pending") return "yellow";
  if (s === "failed") return "red";
  return "gray";
}

function deliveryTone(status: string): "blue" | "purple" | "indigo" | "orange" | "green" | "red" | "gray" {
  if (!status) return "gray";
  const s = status.toLowerCase();
  if (s === "delivered") return "green";
  if (s === "shipped") return "indigo";
  if (s === "out for delivery") return "orange";
  if (s === "processing") return "purple";
  if (s === "placed") return "blue";
  if (s === "cancelled") return "red";
  if (s === "refunded") return "gray";
  return "blue"; // Default to blue for others
}

function formatDate(iso: string) {
  if (!iso) return "N/A";
  try {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return "N/A";
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "N/A";
  }
}

function getExpectedDelivery(iso: string) {
  if (!iso) return "N/A";
  try {
    const date = new Date(iso);
    date.setDate(date.getDate() + 5); 
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "N/A";
  }
}

function OrderCard({ order, index }: { order: Order; index: number }) {
  const products = (order.products || []) as OrderProduct[];
  const uniqueProductsCount = products.length;
  const totalQuantity = products.reduce((sum, p) => sum + (p.quantity || 1), 0);
  const productsSummary = `${uniqueProductsCount} ${uniqueProductsCount === 1 ? "Product" : "Products"} · Qty ${totalQuantity}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden hover:shadow-md transition-all duration-300"
    >
      {/* Order Header - Amazon/Flipkart Style */}
      <div className="bg-slate-50/80 px-4 py-4 sm:px-6 border-b border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-y-4">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Order ID</p>
              <p className="text-xs font-bold text-slate-900 mt-0.5">#{order.id.toString().toUpperCase()}</p>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Date Placed</p>
              <p className="text-xs font-bold text-slate-700 mt-0.5">{formatDate(order.createdAt)}</p>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Items</p>
              <p className="text-xs font-bold text-slate-700 mt-0.5">{productsSummary}</p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Amount</p>
            <p className="text-sm font-black text-slate-900 mt-0.5">₹{Number(order.totalAmount).toLocaleString("en-IN")}</p>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="px-4 py-3 sm:px-6 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {statusBadge("Payment", order.paymentStatus, paymentTone(order.paymentStatus))}
          {statusBadge("Order", order.orderStatus, deliveryTone(order.orderStatus))}
        </div>
        {order.orderStatus !== "Cancelled" && order.orderStatus !== "Delivered" && (
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <p className="text-[11px] font-bold text-slate-500">
              Expected Delivery: <span className="text-slate-900 font-black ml-1">{getExpectedDelivery(order.createdAt)}</span>
            </p>
          </div>
        )}
      </div>

      {/* Items Section */}
      <div className="divide-y divide-slate-50">
        {products.map((item, idx) => (
          <div key={idx} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6 group">
            {/* Image Container */}
            <div className="relative h-24 w-24 sm:h-28 sm:w-24 flex-shrink-0 bg-slate-50 rounded-lg overflow-hidden border border-slate-100 mx-auto sm:mx-0">
              {item.image && item.image !== 'null' ? (
                <Image src={item.image} alt={item.title || "Product"} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="100px" />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-300">
                  <Package className="h-10 w-10" />
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 text-base line-clamp-2 hover:text-orange-600 transition-colors cursor-pointer leading-tight">
                    {item.title || "Product Item"}
                  </h3>
                  
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                    {item.selectedColor && item.selectedColor !== 'Default' && (
                      <p className="text-[12px] font-medium text-slate-500">
                        Color: <span className="text-slate-900 font-bold">{item.selectedColor}</span>
                      </p>
                    )}
                    {item.selectedSize && item.selectedSize !== 'N/A' && (
                      <p className="text-[12px] font-medium text-slate-500">
                        Size: <span className="text-slate-900 font-bold">{item.selectedSize}</span>
                      </p>
                    )}
                    <p className="text-[12px] font-medium text-slate-500">
                      Qty: <span className="text-slate-900 font-bold">{item.quantity}</span>
                    </p>
                  </div>
                </div>

                <div className="sm:text-right flex flex-row sm:flex-col items-center sm:items-end gap-2 sm:gap-0 mt-1 sm:mt-0">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter sm:tracking-normal">Unit Price</p>
                  <p className="font-black text-slate-900 text-sm sm:text-base">₹{Number(item.priceAtPurchase || 0).toLocaleString("en-IN")}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-4 sm:px-6 bg-slate-50/50 flex flex-row items-center justify-end gap-3">
        <Link
          href={`/orders/${order.id}`}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm active:scale-95"
        >
          View Details
        </Link>
        <Link
          href={`/orders/${order.id}/track`}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-7 py-2.5 text-xs font-bold text-white hover:bg-orange-600 transition-all shadow-sm active:scale-95"
        >
          <Truck className="h-4 w-4" />
          Track
        </Link>
      </div>
    </motion.article>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      router.replace("/login");
      return;
    }

    getMyOrders(user.id)
      .then(setOrders)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load orders"))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50/80 to-white pb-20">
      <div className="container mx-auto max-w-3xl px-4 pt-8 sm:pt-12">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-orange-600 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to store
          </Link>
          <h1 className="mt-4 text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">My Orders</h1>
          <p className="mt-2 text-gray-500 text-sm">Track deliveries and payment status for all your purchases</p>
        </div>

        {loading && <OrdersSkeleton />}

        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        {!loading && !error && orders.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-white shadow-sm border border-gray-100 overflow-hidden p-12 text-center"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-orange-600">
              <Package className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-black text-gray-900">No orders yet</h2>
            <p className="mt-3 text-gray-500 text-sm max-w-sm mx-auto">
              You haven&apos;t placed any orders yet. Start shopping to see your orders here.
            </p>
            <Link
              href="/"
              className="mt-8 inline-block rounded-xl bg-gray-900 px-10 py-4 text-sm font-bold text-white hover:bg-orange-600 transition-all"
            >
              Start Shopping
            </Link>
          </motion.div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order, index) => (
              <OrderCard key={order.id} order={order} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
