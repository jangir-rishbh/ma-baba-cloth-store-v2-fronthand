"use client";

import Link from "next/link";
import { ChevronLeft, Package } from "lucide-react";

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      <div className="container mx-auto max-w-3xl px-4 pt-12">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-orange-600 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to store
          </Link>
        </div>

        <div className="rounded-3xl bg-white shadow-sm border border-gray-100 overflow-hidden p-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <Package className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-black text-gray-900">My Orders</h1>
          <p className="mt-4 text-gray-500">You haven&apos;t placed any orders yet. Start shopping to see your orders here.</p>
          <Link
            href="/"
            className="mt-8 inline-block rounded-xl bg-gray-900 px-10 py-4 text-sm font-bold text-white hover:bg-orange-600 transition-all"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
