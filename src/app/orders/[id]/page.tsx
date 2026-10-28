"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  ChevronLeft, 
  Package, 
  MapPin, 
  User, 
  Loader2,
  Printer,
  Truck,
  RotateCcw,
  XCircle,
  ExternalLink,
  ShieldCheck,
  CreditCard,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { fetchOrderDetails } from "@/lib/orders";
import type { Order } from "@/types/order";
import CustomerOrderActionsModal from "@/components/orders/CustomerOrderActions";
import CustomerInvoiceModal from "@/components/orders/CustomerInvoiceModal";

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState<"cancel" | "return" | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrderDetails(id)
      .then((data) => setOrder(data))
      .catch((err) => showToast(err.message, "error"))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-slate-900" />
      </div>
    );
  }

  if (!order) return null;

  const formatDate = (iso: string) => {
    if (!iso) return "N/A";
    return new Date(iso).toLocaleDateString("en-IN", { 
      day: "numeric", 
      month: "short", 
      year: "numeric" 
    });
  };

  const statusNorm = (order.orderStatus || "").toLowerCase();
  const canCancel = statusNorm === "pending" || statusNorm === "placed";
  const canReturn = statusNorm === "delivered";
  const isCancelled = statusNorm === "cancelled";

  const products = order.products || [];
  const subtotal = products.reduce(
    (acc: number, item: any) => acc + (item.subtotal || Number(item.priceAtPurchase || item.price || 0) * (item.quantity || 1)),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans">
      <div className="max-w-5xl mx-auto px-4 pt-8 sm:pt-12">
        {/* Navigation & Actions Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors group"
          >
            <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to My Orders
          </Link>

          <div className="flex items-center gap-2">
            {!isCancelled && (
              <Link
                href={`/orders/${order.id}/track`}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold rounded-xl transition shadow-2xs"
              >
                <Truck size={14} className="text-orange-500" />
                Live Tracking
              </Link>
            )}
            <button
              onClick={() => setShowInvoice(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold rounded-xl transition shadow-2xs"
            >
              <Printer size={14} />
              Invoice
            </button>
            {canCancel && (
              <button
                onClick={() => setActionModal("cancel")}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold rounded-xl transition shadow-2xs"
              >
                <XCircle size={14} />
                Cancel Order
              </button>
            )}
            {canReturn && (
              <button
                onClick={() => setActionModal("return")}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition shadow-2xs"
              >
                <RotateCcw size={14} />
                Return / Exchange
              </button>
            )}
          </div>
        </div>

        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Order #{String(order.id).toUpperCase()}
            </h1>
            <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
              isCancelled
                ? "bg-rose-50 text-rose-700 border border-rose-200"
                : statusNorm === "delivered"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
            }`}>
              {order.orderStatus}
            </span>
          </div>
          <p className="text-slate-500 mt-1 font-medium text-sm">
            Placed on {formatDate(order.createdAt)} · Total {products.length} {products.length === 1 ? "item" : "items"}
          </p>
        </div>

        {/* Active Courier / AWB Tracking Banner */}
        {order.shipment?.trackingNumber && (
          <div className="mb-8 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50/80 to-indigo-50/60 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0">
                <Truck size={20} />
              </div>
              <div>
                <p className="text-xs font-black text-violet-950 uppercase tracking-wide">
                  Courier Dispatched: {order.shipment.carrier || "Express Courier"}
                </p>
                <p className="text-xs text-violet-700 font-mono mt-0.5">
                  AWB Tracking Number: <span className="font-bold">{order.shipment.trackingNumber}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {order.shipment.trackingUrl ? (
                <a
                  href={order.shipment.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-violet-700 border border-violet-200 hover:bg-violet-50 rounded-xl text-xs font-bold transition shadow-2xs"
                >
                  Track on Courier Site
                  <ExternalLink size={12} />
                </a>
              ) : (
                <Link
                  href={`/orders/${order.id}/track`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition shadow-2xs"
                >
                  View Live Journey
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* 1. Ordered Products */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Items in this order ({products.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {products.map((item: any, idx: number) => (
                  <div key={idx} className="p-6 flex gap-5">
                    <div className="relative h-24 w-20 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 shrink-0">
                      {item.image ? (
                        <Image src={item.image} alt={item.title || "Product"} fill className="object-cover" sizes="80px" />
                      ) : (
                        <div className="flex items-center justify-center h-full text-slate-200">
                          <Package size={28} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm line-clamp-2">{item.title || "Product Item"}</h3>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-500">
                            {item.selectedSize && item.selectedSize !== "N/A" && (
                              <span className="bg-slate-100 px-2 py-0.5 rounded-md">Size: {item.selectedSize}</span>
                            )}
                            {item.selectedColor && item.selectedColor !== "Default" && (
                              <span className="bg-slate-100 px-2 py-0.5 rounded-md">Color: {item.selectedColor}</span>
                            )}
                            <span className="bg-slate-100 px-2 py-0.5 rounded-md">Qty: {item.quantity}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-slate-900">
                            ₹{Number(item.subtotal || item.priceAtPurchase * (item.quantity || 1)).toLocaleString("en-IN")}
                          </p>
                          <p className="text-[10px] font-bold text-slate-400 mt-0.5">
                            ₹{Number(item.priceAtPurchase || item.price || 0).toLocaleString("en-IN")} / unit
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 2. Customer Refunds Card (If refunds exist) */}
            {order.refunds && order.refunds.length > 0 && (
              <section className="bg-purple-50/70 border border-purple-200 rounded-2xl p-6 shadow-xs space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center">
                    <RotateCcw size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-purple-950">Refund Processed</h3>
                    <p className="text-xs text-purple-700">Money has been refunded to your original payment method.</p>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  {order.refunds.map((ref) => (
                    <div key={ref.id} className="flex justify-between items-center p-3 bg-white rounded-xl border border-purple-100 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">Refund Amount: ₹{Number(ref.amount).toLocaleString("en-IN")}</p>
                        <p className="text-[10px] text-slate-400">Reason: {ref.reason}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                        {ref.status || "Completed"}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 3. Price Breakdown */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">Price Breakdown</h2>
              </div>
              <div className="p-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Items Subtotal</span>
                  <span className="text-slate-900 font-bold">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Delivery Charges</span>
                  <span className="text-emerald-600 font-bold">FREE</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Taxes & GST</span>
                  <span className="text-slate-900 font-bold">Included</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-sm font-black text-slate-900 uppercase tracking-wider">Grand Total</span>
                  <span className="text-xl font-black text-slate-900">₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}</span>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar Area */}
          <aside className="space-y-6">
            {/* Payment Details */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
              <h3 className="text-xs font-black text-slate-900 mb-4 uppercase tracking-wider flex items-center gap-2">
                <CreditCard size={15} className="text-slate-400" />
                Payment Summary
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Payment Method</p>
                  <p className="text-sm font-bold text-slate-700 uppercase mt-0.5">{order.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Payment Status</p>
                  <p className="text-sm font-bold text-slate-700 capitalize mt-0.5">{order.paymentStatus}</p>
                </div>
                {order.razorpayPaymentId && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Transaction ID</p>
                    <p className="text-[11px] font-mono text-slate-600 break-all bg-slate-50 p-2 rounded-lg mt-0.5">
                      {order.razorpayPaymentId}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Shipping Address */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
              <h3 className="text-xs font-black text-slate-900 mb-4 uppercase tracking-wider flex items-center gap-2">
                <MapPin size={15} className="text-slate-400" />
                Delivery Address
              </h3>
              <div className="text-xs space-y-1 text-slate-600 leading-relaxed">
                <p className="font-bold text-slate-900 text-sm">
                  {order.shippingAddress?.fullName || order.customer?.name || "Customer"}
                </p>
                <p>{order.shippingAddress?.address_line1 || order.shippingAddress?.addressLine1 || order.shippingAddress?.houseNo}</p>
                {(order.shippingAddress?.address_line2 || order.shippingAddress?.addressLine2 || order.shippingAddress?.roadArea) && (
                  <p>{order.shippingAddress?.address_line2 || order.shippingAddress?.addressLine2 || order.shippingAddress?.roadArea}</p>
                )}
                <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
                <p className="font-bold text-slate-700 pt-1">Phone: {order.shippingAddress?.phone || order.customer?.phone || "N/A"}</p>
              </div>
            </section>

            {/* Customer Care / Help Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider">Need Help With Order?</h4>
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                Have questions about your delivery or return? Our customer support is ready to assist.
              </p>
              <Link
                href="/support"
                className="inline-block mt-2 text-xs font-bold text-orange-400 hover:text-orange-300 transition"
              >
                Contact Support →
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Cancel or Return Action Modal */}
      {actionModal && (
        <CustomerOrderActionsModal
          orderId={order.id}
          orderNumber={String(order.id)}
          type={actionModal}
          onClose={() => setActionModal(null)}
          onSuccess={(updated) => {
            setOrder(updated);
            showToast(
              actionModal === "cancel" ? "Order cancelled successfully." : "Return request submitted.",
              "success"
            );
          }}
        />
      )}

      {/* Invoice Modal */}
      {showInvoice && (
        <CustomerInvoiceModal
          order={order}
          onClose={() => setShowInvoice(false)}
        />
      )}
    </div>
  );
}
