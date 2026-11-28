"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, Package, ShoppingBag } from "lucide-react";
import { getStoredUser } from "@/lib/auth";
import { getMyOrders } from "@/lib/orders";
import type { Order } from "@/types/order";
import OrdersSkeleton from "@/components/orders/OrdersSkeleton";
import OrderCard from "@/components/orders/OrderCard";

const getCachedOrders = (userId: number): Order[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(`mababa_orders_cache_${userId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.warn("Failed to parse cached orders:", e);
  }
  return [];
};

const saveCachedOrders = (userId: number, orders: Order[]) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`mababa_orders_cache_${userId}`, JSON.stringify(orders));
  } catch (e) {
    console.warn("Failed to save cached orders:", e);
  }
};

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

    // 1. Instant 0ms Render from Local SWR Cache
    const cached = getCachedOrders(user.id);
    if (cached.length > 0) {
      setOrders(cached);
      setLoading(false);
    }

    // 2. Background Revalidation (Silent Instant Fetch)
    getMyOrders(user.id)
      .then((fresh) => {
        setOrders(fresh);
        saveCachedOrders(user.id, fresh);
        setError("");
      })
      .catch((err) => {
        if (cached.length === 0) {
          setError(err instanceof Error ? err.message : "Failed to load orders");
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-800 pb-24 font-sans antialiased">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        {/* ── Navigation & Page Header ── */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors w-fit group"
          >
            <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to store
          </Link>

          <div className="mt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                My Orders
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 font-medium">
                Track deliveries, payment status, and order history for all your purchases
              </p>
            </div>

            {!loading && !error && orders.length > 0 && (
              <span className="self-start sm:self-auto text-xs font-bold text-slate-600 bg-white border border-slate-200/80 px-3 py-1.5 rounded-xl shadow-2xs">
                {orders.length} {orders.length === 1 ? "Order" : "Orders"}
              </span>
            )}
          </div>
        </div>

        {/* ── Loading Skeleton ── */}
        {loading && <OrdersSkeleton />}

        {/* ── Error Banner ── */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700 text-xs font-bold shadow-2xs">
            {error}
          </div>
        )}

        {/* ── Empty State ── */}
        {!loading && !error && orders.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-white shadow-2xs border border-slate-200/80 p-12 text-center"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h2 className="text-lg font-black text-slate-900">No orders yet</h2>
            <p className="mt-2 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              You haven&apos;t placed any orders yet. Browse our collection and start shopping today!
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-7 py-3 text-xs font-bold text-white hover:bg-orange-600 transition-all shadow-2xs active:scale-95"
            >
              Start Shopping
            </Link>
          </motion.div>
        )}

        {/* ── Orders List ── */}
        {!loading && !error && orders.length > 0 && (
          <div className="space-y-5">
            {orders.map((order, index) => (
              <OrderCard key={order.id} order={order} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
