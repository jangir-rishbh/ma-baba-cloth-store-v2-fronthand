"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, Package } from "lucide-react";
import { getStoredUser } from "@/lib/auth";
import { getMyOrders } from "@/lib/orders";
import type { Order } from "@/types/order";
import OrdersSkeleton from "@/components/orders/OrdersSkeleton";
import OrderCard from "@/components/orders/OrderCard";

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
      <div className="container mx-auto max-w-3xl px-4 pt-28 sm:pt-32">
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
