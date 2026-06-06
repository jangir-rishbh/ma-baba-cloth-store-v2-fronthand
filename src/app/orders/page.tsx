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

function statusBadge(label: string, tone: "green" | "amber" | "blue" | "gray" | "rose") {
  const tones = {
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    amber: "bg-amber-50 text-amber-700 border-amber-100",
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    gray: "bg-gray-50 text-gray-600 border-gray-100",
    rose: "bg-rose-50 text-rose-700 border-rose-100",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${tones[tone]}`}>
      {label}
    </span>
  );
}

function paymentTone(status: string): "green" | "amber" | "rose" | "gray" {
  if (!status) return "gray";
  const s = status.toLowerCase();
  if (s === "paid") return "green";
  if (s === "pending") return "amber";
  if (s === "failed") return "rose";
  return "gray";
}

function deliveryTone(status: string): "blue" | "green" | "amber" | "gray" | "rose" {
  if (!status) return "gray";
  const s = status.toLowerCase();
  if (s === "delivered") return "green";
  if (s === "shipped") return "blue";
  if (s === "processing" || s === "placed") return "amber";
  if (s === "cancelled") return "rose";
  return "gray";
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function OrderCard({ order, index }: { order: Order; index: number }) {
  const products = (order.products || []) as OrderProduct[];
  const [isExpanded, setIsExpanded] = useState(false);
  const PaymentIcon = order.paymentMethod === "cod" ? Banknote : CreditCard;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      className="rounded-2xl border border-gray-100 bg-white shadow-sm shadow-gray-100/60 overflow-hidden hover:shadow-md hover:border-gray-200 transition-all duration-300"
    >
      {/* Header Info */}
      <div className="bg-gray-50/50 px-5 py-3 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Order ID</p>
            <p className="text-xs font-black text-gray-900">#{order.id.toString().toUpperCase()}</p>
          </div>
          <div className="h-8 w-px bg-gray-200 hidden sm:block" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Customer</p>
            <p className="text-xs font-bold text-gray-900">{order.customerName || 'Guest'}</p>
          </div>
          <div className="h-8 w-px bg-gray-200 hidden sm:block" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Date Placed</p>
            <p className="text-xs font-bold text-gray-700">{formatDate(order.createdAt)}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {statusBadge(order.paymentStatus, paymentTone(order.paymentStatus))}
          {statusBadge(order.orderStatus, deliveryTone(order.orderStatus))}
        </div>
      </div>

      {/* Shipping Address */}
      {(order as any).shippingAddress && (
        <div className="px-5 py-2 bg-gray-50/30 border-b border-gray-100">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1">
            <Truck size={10} /> Shipping to
          </p>
          <p className="text-[11px] text-gray-600 line-clamp-1">
            {(order as any).shippingAddress.address_line1}, {(order as any).shippingAddress.city}, {(order as any).shippingAddress.state} - {(order as any).shippingAddress.pincode}
          </p>
        </div>
      )}

      {/* Items Section */}
      <div className="p-5 space-y-4">
        {products.slice(0, isExpanded ? undefined : 1).map((item, idx) => (
          <div key={idx} className="flex gap-4 group">
            <div className="relative h-20 w-16 flex-shrink-0 bg-gray-50 rounded-lg overflow-hidden border border-gray-100">
              {item.image && item.image !== 'null' ? (
                <Image src={item.image} alt={item.title || "Product"} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="64px" />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-300">
                  <Package className="h-6 w-6" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0 py-1">
              <h3 className="font-bold text-gray-900 text-sm line-clamp-1 group-hover:text-pink-600 transition-colors">
                {item.title || "Product Item"}
              </h3>
              <p className="text-[11px] text-gray-500 mt-1 font-medium">
                {item.selectedSize !== 'N/A' && `Size: ${item.selectedSize}`} 
                {item.selectedColor !== 'Default' && ` • Color: ${item.selectedColor}`}
                {` • Qty: ${item.quantity}`}
              </p>
              <p className="font-black text-gray-900 mt-1 text-sm">₹{Number(item.priceAtPurchase || 0).toLocaleString("en-IN")}</p>
            </div>
          </div>
        ))}

        {products.length > 1 && (
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[11px] font-bold text-pink-600 hover:text-pink-700 transition-colors flex items-center gap-1 mt-2"
          >
            {isExpanded ? "Show less" : `+ ${products.length - 1} more items...`}
          </button>
        )}
      </div>

      {/* Footer / Summary */}
      <div className="px-5 py-4 bg-white border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gray-50 rounded-lg">
            <PaymentIcon className="h-4 w-4 text-gray-600" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Payment</p>
            <p className="text-xs font-bold text-gray-700 capitalize">{order.paymentMethod}</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total Amount</p>
            <p className="text-lg font-black text-gray-900">₹{Number(order.totalAmount).toLocaleString("en-IN")}</p>
          </div>
          <Link
            href={`/orders/${order.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-pink-600 transition-all shadow-sm active:scale-95"
          >
            <Truck className="h-4 w-4" />
            Track
          </Link>
        </div>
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
