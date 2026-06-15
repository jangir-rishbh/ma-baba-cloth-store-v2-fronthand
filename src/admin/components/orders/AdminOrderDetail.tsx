"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  MapPin,
  User,
  CreditCard,
  Package,
  Clock,
  Phone,
  Mail,
  Truck,
  Box,
  CheckCircle2,
  Calendar,
  Loader2,
  ExternalLink,
  Check,
  X,
} from "lucide-react";
import AdminTopBar from "@/admin/components/AdminTopBar";
import {
  fetchAdminOrder,
  formatMoney,
  formatOrderDate,
  updateAdminOrderStatus,
} from "@/lib/adminOrders";
import type { AdminOrderDetail, OrderStatus } from "@/types/admin/order";
import { ORDER_STATUSES } from "@/types/admin/order";

type Props = {
  orderId: string;
};

const statusSteps = [
  { label: "Pending", icon: Clock, color: "text-slate-400", bg: "bg-slate-50" },
  { label: "Placed", icon: Package, color: "text-slate-500", bg: "bg-slate-50" },
  { label: "Processing", icon: Box, color: "text-blue-500", bg: "bg-blue-50" },
  { label: "Shipped", icon: Truck, color: "text-purple-500", bg: "bg-purple-50" },
  { label: "Out for Delivery", icon: MapPin, color: "text-amber-500", bg: "bg-amber-50" },
  { label: "Delivered", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
];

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
      <div className="flex min-h-[50vh] items-center justify-center p-6">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="p-6">
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error ?? "Order not found"}
        </p>
        <Link
          href="/admin/orders"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-violet-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to orders
        </Link>
      </div>
    );
  }

  const currentStepIndex = statusSteps.findIndex(s => s.label.toLowerCase() === order.orderStatus.toLowerCase());
  const addr = order.shippingAddress;

  return (
    <>
      <AdminTopBar
        title="Order Management"
        subtitle={`Viewing details for ${order.orderNumber}`}
      />

      <div className="admin-page-content space-y-8 p-6 lg:p-10 max-w-6xl mx-auto">
        {/* Navigation & Quick Stats */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-violet-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders List
          </Link>

          <div className="flex flex-wrap items-center gap-4 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
            <div className="px-4 py-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status Management</p>
              <div className="flex items-center gap-3 mt-1">
                {order.orderStatus === "Pending" ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleStatusChange("Placed")}
                      disabled={statusUpdating}
                      className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition disabled:opacity-50 shadow-sm"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleStatusChange("Cancelled")}
                      disabled={statusUpdating}
                      className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 transition disabled:opacity-50 shadow-sm"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                ) : (
                  <select 
                    value={order.orderStatus}
                    onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
                    disabled={statusUpdating}
                    className="bg-slate-50 border-none rounded-lg px-3 py-1.5 text-xs font-bold outline-none focus:ring-2 focus:ring-violet-500 transition-all cursor-pointer"
                  >
                    {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                )}
                {statusUpdating && <Loader2 className="h-4 w-4 animate-spin text-violet-600" />}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Section 1: Order Summary */}
            <section className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm overflow-hidden relative">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <h2 className="text-xl font-black text-slate-900">Order Summary</h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">Details and tracking timeline</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-violet-600">{formatMoney(order.totalAmount)}</span>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Amount</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mb-10 pb-8 border-b border-slate-50">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Order ID</p>
                  <p className="text-sm font-bold text-slate-900">{order.id}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Date</p>
                  <p className="text-sm font-bold text-slate-900">{formatOrderDate(order.createdAt)}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Payment Method</p>
                  <p className="text-sm font-bold text-slate-900 uppercase">{order.payment.method}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Payment Status</p>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    order.payment.status === 'Paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {order.payment.status}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Order Status</p>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    order.orderStatus === 'Cancelled' ? 'bg-rose-50 text-rose-600' : 'bg-violet-50 text-violet-600'
                  }`}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              {/* Order Timeline */}
              <div className="relative flex justify-between items-start pt-4">
                <div className="absolute top-[1.35rem] left-0 w-full h-0.5 bg-slate-100 -z-0" />
                <div 
                  className="absolute top-[1.35rem] left-0 h-0.5 bg-violet-500 transition-all duration-500 -z-0" 
                  style={{ width: `${Math.max(0, (currentStepIndex / (statusSteps.length - 1)) * 100)}%` }}
                />
                
                {statusSteps.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = idx <= currentStepIndex;
                  return (
                    <div key={step.label} className="relative z-10 flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                        isActive ? 'bg-violet-600 text-white shadow-lg shadow-violet-200' : 'bg-white border-2 border-slate-100 text-slate-300'
                      }`}>
                        <Icon size={18} />
                      </div>
                      <p className={`mt-3 text-[10px] font-black uppercase tracking-wider ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 4: Ordered Products Table */}
            <section className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
              <div className="p-6 sm:p-8 border-b border-slate-50">
                <h2 className="text-lg font-black text-slate-900">Ordered Products</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50">
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Info</th>
                      <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Qty</th>
                      <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Price</th>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {order.products.map((item, idx) => (
                      <tr key={idx} className="group hover:bg-slate-50/30 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="relative h-16 w-12 bg-slate-50 rounded-lg overflow-hidden border border-slate-100 flex-shrink-0">
                              {item.image ? (
                                <Image src={item.image} alt={item.title} fill className="object-cover" sizes="64px" />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center text-slate-300">
                                  <Package size={24} />
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-sm">{item.title}</p>
                              <p className="text-[10px] text-slate-400 mt-1 font-bold uppercase tracking-wider">
                                {item.selectedSize || "N/A"} / {item.selectedColor || "Default"}
                              </p>
                              <p className="text-[10px] text-violet-500 font-bold mt-1">ID: {item.productId}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-6 font-bold text-slate-700 text-sm text-center">{item.quantity}</td>
                        <td className="px-4 py-6 font-bold text-slate-700 text-sm">{formatMoney(item.price)}</td>
                        <td className="px-8 py-6 font-black text-slate-900 text-sm text-right">
                          {formatMoney(item.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="bg-slate-50/50 px-8 py-6 flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Final Amount</span>
                <span className="text-2xl font-black text-slate-900">{formatMoney(order.totalAmount)}</span>
              </div>
            </section>
          </div>

          {/* Aside Section */}
          <div className="space-y-8">
            {/* Section 2: Customer Information */}
            <section className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
              <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-wider border-b border-slate-50 pb-4 flex items-center gap-2">
                <User size={16} className="text-violet-500" />
                Customer Info
              </h3>
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Full Name</p>
                  <p className="text-sm font-bold text-slate-900">{order.customer.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Email Address</p>
                  <div className="flex items-center gap-2">
                    <Mail size={14} className="text-slate-400" />
                    <p className="text-sm font-medium text-slate-700 break-all">{order.customer.email || "N/A"}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Phone Number</p>
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-slate-400" />
                    <p className="text-sm font-medium text-slate-700">{order.customer.phone || "N/A"}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Shipping Address */}
            <section className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
              <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-wider border-b border-slate-50 pb-4 flex items-center gap-2">
                <MapPin size={16} className="text-violet-500" />
                Shipping Details
              </h3>
              <div className="space-y-1 text-sm font-medium text-slate-700 leading-relaxed">
                <p className="font-bold text-slate-900 mb-2">{addr.fullName || order.customer.name}</p>
                <p>{addr.address}</p>
                <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                <p>{addr.country || "India"}</p>
                {addr.phone && (
                  <p className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2">
                    <Phone size={14} className="text-slate-400" />
                    <span className="font-bold text-slate-900">{addr.phone}</span>
                  </p>
                )}
              </div>
            </section>

            {/* Payment Details */}
            <section className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
              <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-wider border-b border-slate-50 pb-4 flex items-center gap-2">
                <CreditCard size={16} className="text-violet-500" />
                Payment Record
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase">Method</span>
                  <span className="text-xs font-black text-slate-900 uppercase">{order.payment.method}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase">Status</span>
                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    order.payment.status === 'Paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {order.payment.status}
                  </span>
                </div>
                {order.payment.razorpayPaymentId && (
                  <div className="pt-3 border-t border-slate-50">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Transaction ID</p>
                    <p className="text-[10px] font-mono font-bold text-slate-600 break-all">{order.payment.razorpayPaymentId}</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}

