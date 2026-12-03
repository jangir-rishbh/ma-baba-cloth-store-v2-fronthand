"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertTriangle, ChevronLeft, RefreshCw, Search, ShoppingBag, X } from "lucide-react";
import { getStoredUser } from "@/lib/auth";
import { getMyOrders } from "@/lib/orders";
import type { Order } from "@/types/order";
import OrdersSkeleton from "@/components/orders/OrdersSkeleton";
import OrderCard from "@/components/orders/OrderCard";

type OrderTab = "all" | "in_progress" | "delivered" | "returns_cancelled";

const normalizeOrderStatus = (status?: string | null) =>
  String(status || "placed").trim().toLowerCase().replace(/_/g, " ");

const classifyOrderTab = (order: Order): Exclude<OrderTab, "all"> => {
  const s = normalizeOrderStatus(order.orderStatus);
  if (s === "delivered") return "delivered";
  if (s === "cancelled" || s === "refunded" || s === "return requested") {
    return "returns_cancelled";
  }
  return "in_progress";
};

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
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [syncWarning, setSyncWarning] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<OrderTab>("all");

  const fetchOrders = useCallback(
    async (userId: number, hasCached: boolean) => {
      setRefreshing(true);
      try {
        const fresh = await getMyOrders(userId);
        setOrders(fresh);
        saveCachedOrders(userId, fresh);
        setError("");
        setSyncWarning("");
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load orders";
        if (!hasCached) {
          setError(msg);
        } else {
          setSyncWarning("Could not refresh latest orders. Showing your last saved snapshot.");
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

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

    // 2. Background Revalidation
    fetchOrders(user.id, cached.length > 0);
  }, [router, fetchOrders]);

  const handleManualRefresh = () => {
    const user = getStoredUser();
    if (!user || refreshing) return;
    fetchOrders(user.id, orders.length > 0);
  };

  const tabCounts = useMemo(() => {
    const counts = {
      all: orders.length,
      in_progress: 0,
      delivered: 0,
      returns_cancelled: 0,
    };
    for (const order of orders) {
      counts[classifyOrderTab(order)] += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (activeTab !== "all" && classifyOrderTab(order) !== activeTab) {
        return false;
      }
      if (!q) return true;
      const orderIdStr = String(order.id || "").toLowerCase();
      const orderNumStr = String(order.orderNumber || "").toLowerCase();
      if (orderIdStr.includes(q) || orderNumStr.includes(q)) return true;
      const items = order.products || [];
      return items.some((item) => {
        const title = String(item.title || item.name || "").toLowerCase();
        return title.includes(q);
      });
    });
  }, [orders, activeTab, searchQuery]);

  const filterTabs: Array<{ id: OrderTab; label: string; count: number }> = [
    { id: "all", label: "All", count: tabCounts.all },
    { id: "in_progress", label: "In Progress", count: tabCounts.in_progress },
    { id: "delivered", label: "Delivered", count: tabCounts.delivered },
    { id: "returns_cancelled", label: "Returns & Cancelled", count: tabCounts.returns_cancelled },
  ];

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

            {!loading && !error && (
              <div className="flex items-center gap-2 self-start sm:self-auto">
                {orders.length > 0 && (
                  <span className="text-xs font-bold text-slate-600 bg-white border border-slate-200/80 px-3 py-1.5 rounded-xl shadow-2xs">
                    {orders.length} {orders.length === 1 ? "Order" : "Orders"}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  disabled={refreshing}
                  title="Refresh orders"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-xl shadow-2xs transition disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-orange-600" : ""}`} />
                  <span className="hidden sm:inline">{refreshing ? "Syncing..." : "Refresh"}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Non-blocking Stale Cache Warning ── */}
        {!loading && syncWarning && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-amber-800 shadow-2xs">
            <span className="inline-flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              {syncWarning}
            </span>
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={refreshing}
              className="rounded-lg bg-amber-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-amber-700 transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* ── Search & Status Filter Tabs ── */}
        {!loading && !error && orders.length > 0 && (
          <div className="mb-6 space-y-3">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Order ID or product name..."
                className="w-full rounded-2xl border border-slate-200/90 bg-white pl-10 pr-9 py-2.5 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 shadow-2xs transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {filterTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      isActive
                        ? "bg-slate-900 text-white shadow-2xs"
                        : "bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-black ${
                        isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Loading Skeleton ── */}
        {loading && <OrdersSkeleton />}

        {/* ── Error Banner ── */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700 text-xs font-bold shadow-2xs space-y-3">
            <p>{error}</p>
            <button
              type="button"
              onClick={handleManualRefresh}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 transition cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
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

        {/* ── Filtered Empty State ── */}
        {!loading && !error && orders.length > 0 && filteredOrders.length === 0 && (
          <div className="rounded-3xl bg-white shadow-2xs border border-slate-200/80 p-10 text-center">
            <h2 className="text-base font-black text-slate-900">No matching orders found</h2>
            <p className="mt-1.5 text-xs text-slate-500">
              Try clearing your search or switching status filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveTab("all");
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-orange-600 transition cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* ── Orders List ── */}
        {!loading && !error && filteredOrders.length > 0 && (
          <div className="space-y-5">
            {filteredOrders.map((order, index) => (
              <OrderCard key={order.id} order={order} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
