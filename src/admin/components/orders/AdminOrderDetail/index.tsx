"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  Check,
  X,
  ChevronRight,
  Printer,
  Download,
} from "lucide-react";
import AdminTopBar from "@/admin/components/AdminTopBar";
import {
  fetchAdminOrder,
  updateAdminOrderStatus,
  isPendingOrderStatus,
  normalizeOrderStatus,
} from "@/lib/adminOrders";
import type { AdminOrderDetail, OrderStatus } from "@/types/admin/order";
import { ORDER_STATUSES } from "@/types/admin/order";

// Modular Components
import OrderSummaryCard from "../OrderSummaryCard";
import CustomerDetailsCard from "../CustomerDetailsCard";
import ShippingAddressCard from "../ShippingAddressCard";
import PaymentDetailsCard from "../PaymentDetailsCard";
import OrderProductsTable from "../OrderProductsTable";

type Props = {
  orderId: string;
};

export default function AdminOrderDetailView({ orderId }: Props) {
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminOrder(orderId);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load order");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (status: OrderStatus) => {
    if (!order) return;
    setStatusUpdating(true);
    try {
      const updated = await updateAdminOrderStatus(order.id, status);
      setOrder(updated);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 space-y-4">
        <div className="relative">
          <Loader2 className="h-12 w-12 animate-spin text-violet-600" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-2 w-2 bg-violet-600 rounded-full animate-ping" />
          </div>
        </div>
        <p className="text-sm font-bold text-slate-500 animate-pulse">Fetching order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="p-10 max-w-2xl mx-auto">
        <div className="bg-rose-50 border-2 border-rose-100 rounded-3xl p-8 text-center">
          <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-rose-600" />
          </div>
          <h2 className="text-xl font-black text-slate-900 mb-2">Order Not Found</h2>
          <p className="text-slate-500 font-medium mb-6">
            {error ?? "The order you're looking for doesn't exist or has been removed."}
          </p>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-bold rounded-full hover:bg-black transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <AdminTopBar
        title="Order Details"
        subtitle={`Managing order #${order.orderNumber}`}
      />

      <div className="max-w-7xl mx-auto p-6 lg:p-10 space-y-8">
        {/* Breadcrumbs & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
            <Link href="/admin/orders" className="hover:text-violet-600 transition-colors">Orders</Link>
            <ChevronRight size={12} />
            <span className="text-slate-900">{order.orderNumber}</span>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-violet-600 hover:border-violet-100 transition-all shadow-sm">
              <Printer size={18} />
            </button>
            <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-violet-600 hover:border-violet-100 transition-all shadow-sm">
              <Download size={18} />
            </button>
            <div className="h-8 w-px bg-slate-200 mx-1" />
            
            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</span>
              {isPendingOrderStatus(order.orderStatus) ? (
                <span className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                  Pending
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <select 
                    value={normalizeOrderStatus(order.orderStatus)}
                    onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
                    disabled={statusUpdating}
                    className="bg-slate-50 border-none rounded-lg px-3 py-1 text-xs font-bold outline-none focus:ring-2 focus:ring-violet-500 transition-all cursor-pointer appearance-none pr-8 relative"
                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2364748b\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1rem' }}
                  >
                    {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {statusUpdating && <Loader2 className="h-4 w-4 animate-spin text-violet-600" />}
                </div>
              )}
            </div>
          </div>
        </div>

        {isPendingOrderStatus(order.orderStatus) && (
          <div className="rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-amber-600">
                  Action Required
                </p>
                <h2 className="mt-1 text-lg font-black text-slate-900">
                  Naya order approve karna hai
                </h2>
                <p className="mt-2 text-sm font-medium text-slate-600">
                  Customer ne abhi order place kiya hai. Approve karne par order confirm hoga,
                  reject karne par order cancel ho jayega. Jab tak approve nahi karte, status{" "}
                  <span className="font-bold text-amber-700">Pending</span> rahega.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <button
                  onClick={() => handleStatusChange("Placed")}
                  disabled={statusUpdating}
                  className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition disabled:opacity-50"
                >
                  <Check className="h-4 w-4" />
                  Approve Order
                </button>
                <button
                  onClick={() => handleStatusChange("Cancelled")}
                  disabled={statusUpdating}
                  className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-rose-200 hover:bg-rose-700 transition disabled:opacity-50"
                >
                  <X className="h-4 w-4" />
                  Reject Order
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (Main Info) */}
          <div className="lg:col-span-2 space-y-8">
            <OrderSummaryCard order={order} />
            <OrderProductsTable items={order.products} />
            
            {/* Order Notes / Footer */}
            <div className="bg-violet-600 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-violet-100">
              <div>
                <h4 className="text-lg font-black italic">Ready to ship?</h4>
                <p className="text-violet-100 text-sm font-medium mt-1">Make sure to update the tracking information once dispatched.</p>
              </div>
              <button className="px-8 py-3 bg-white text-violet-600 font-black rounded-full hover:bg-violet-50 transition-all text-sm uppercase tracking-widest shadow-lg">
                Print Shipping Label
              </button>
            </div>
          </div>

          {/* Right Column (Sidebar Info) */}
          <div className="space-y-8">
            <CustomerDetailsCard customer={order.customer} />
            <ShippingAddressCard address={order.shippingAddress} />
            <PaymentDetailsCard 
              payment={order.payment} 
              totalAmount={order.totalAmount}
              paymentDate={order.createdAt}
            />
            
            {/* Quick Support Card */}
            <div className="bg-slate-900 rounded-3xl p-6 text-white overflow-hidden relative group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-violet-600 rounded-full blur-3xl opacity-50 group-hover:opacity-80 transition-opacity" />
              <h4 className="text-sm font-black uppercase tracking-widest mb-2 relative z-10">Need Assistance?</h4>
              <p className="text-xs text-slate-400 font-medium mb-4 relative z-10">Contact our technical support for any issues with this order.</p>
              <button className="w-full py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-black rounded-xl transition-all uppercase tracking-widest relative z-10">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

