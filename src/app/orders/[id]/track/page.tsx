"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  Package,
  Truck,
  Calendar,
  MapPin,
  Loader2,
  XCircle,
  RotateCcw,
  ExternalLink,
  Printer,
  CreditCard,
  Phone,
  HelpCircle,
  Copy,
  Mail,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { fetchOrderDetails } from "@/lib/orders";
import { formatDeliveryDateLabel } from "@/lib/delivery";
import { getProductUrl } from "@/lib/productUrl";
import { getStoredUser } from "@/lib/auth";
import type { Order } from "@/types/order";
import CustomerOrderActionsModal from "@/components/orders/CustomerOrderActions";
import CustomerInvoiceModal from "@/components/orders/CustomerInvoiceModal";
import OrderTrackingStepper, {
  getDisplayStatus,
  getHeadlineStatus,
} from "@/components/orders/OrderTrackingStepper";

export default function UnifiedTrackAndDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState<"cancel" | "return" | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    // 1. Instant 0ms populate from local orders cache if user has it
    const user = getStoredUser();
    let hasCached = false;
    if (user) {
      try {
        const raw = localStorage.getItem(`mababa_orders_cache_${user.id}`);
        if (raw) {
          const list: Order[] = JSON.parse(raw);
          const found = list.find((o) => String(o.id) === String(id));
          if (found) {
            setOrder(found);
            setLoading(false);
            hasCached = true;
          }
        }
      } catch (e) {
        console.warn("Failed to read cached order:", e);
      }
    }

    // 2. Fetch fresh details in background / revalidate
    fetchOrderDetails(id)
      .then((data) => {
        setOrder(data);
        // Also update local cache item if changed
        if (user) {
          try {
            const raw = localStorage.getItem(`mababa_orders_cache_${user.id}`);
            if (raw) {
              const list: Order[] = JSON.parse(raw);
              const updated = list.map((o) => (String(o.id) === String(id) ? data : o));
              localStorage.setItem(`mababa_orders_cache_${user.id}`, JSON.stringify(updated));
            }
          } catch (e) {
            // ignore
          }
        }
      })
      .catch((err) => {
        if (!hasCached) {
          showToast(err.message, "error");
        }
      })
      .finally(() => setLoading(false));
  }, [id, showToast]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
          <p className="text-xs font-bold text-slate-400">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FA] px-4 text-center">
        <Package className="h-12 w-12 text-slate-300 mb-3" />
        <h2 className="text-lg font-bold text-slate-800">Order Not Found</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">We couldn&apos;t retrieve the details for this order. It may not exist or has been removed.</p>
        <Link
          href="/orders"
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
        >
          <ChevronLeft size={16} />
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentStatus = order.orderStatus || "Pending";
  const displayStatus = getDisplayStatus(currentStatus);
  const headlineStatus = getHeadlineStatus(currentStatus);
  const statusNorm = currentStatus.trim().toLowerCase();
  const isTerminalStatus = ["cancelled", "refunded", "return requested", "return_requested"].includes(statusNorm);
  const isCancelled = statusNorm === "cancelled";
  const canCancel = statusNorm === "pending" || statusNorm === "placed";
  const canReturn = statusNorm === "delivered";

  const handleCopyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied`, "success");
    } catch {
      showToast(`Failed to copy ${label}`, "error");
    }
  };

  const formatDate = (iso?: string) => {
    if (!iso) return "N/A";
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getExpectedDelivery = (iso?: string) => {
    if (!iso) return "N/A";
    const date = new Date(iso);
    date.setDate(date.getDate() + 5);
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const products = order.products || [];
  const subtotal = products.reduce(
    (acc: number, item: any) =>
      acc + (item.subtotal || Number(item.priceAtPurchase || item.price || 0) * (item.quantity || 1)),
    0
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-800 pb-24 font-sans antialiased">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {/* ── Top Bar: Back Link & Action Buttons ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors w-fit group"
          >
            <ChevronLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to My Orders
          </Link>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowInvoice(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition shadow-2xs cursor-pointer active:scale-95"
            >
              <Printer size={14} className="text-slate-500" />
              Download Invoice
            </button>

            {canCancel && (
              <button
                type="button"
                onClick={() => setActionModal("cancel")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold rounded-xl transition shadow-2xs cursor-pointer active:scale-95"
              >
                <XCircle size={14} />
                Cancel Order
              </button>
            )}

            {canReturn && (
              <button
                type="button"
                onClick={() => setActionModal("return")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition shadow-2xs cursor-pointer active:scale-95"
              >
                <RotateCcw size={14} className="text-slate-500" />
                Return / Exchange
              </button>
            )}
          </div>
        </div>

        {/* ── Order Title & Header ── */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Order #{String(order.id).toUpperCase()}
                </h1>
                <button
                  type="button"
                  onClick={() => handleCopyText(String(order.id), "Order ID")}
                  title="Copy Order ID"
                  aria-label="Copy Order ID"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
                >
                  <Copy size={13} />
                </button>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                    isCancelled
                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                      : statusNorm === "delivered"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : statusNorm === "refunded"
                          ? "bg-purple-50 text-purple-700 border border-purple-200"
                          : "bg-blue-50 text-blue-700 border border-blue-200"
                  }`}
                >
                  {displayStatus}
                </span>
              </div>
              <p className="text-slate-400 mt-1 font-medium text-xs">
                Placed on {formatDate(order.createdAt)} · {products.length}{" "}
                {products.length === 1 ? "item" : "items"}
              </p>
            </div>

            <div className="sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                Total Amount
              </span>
              <span className="text-xl sm:text-2xl font-black text-slate-900">
                ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            CARD 1: LIVE DELIVERY STATUS & TRACKING TIMELINE
           ══════════════════════════════════════════════════════════════ */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-7 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-100">
            <div>
              <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                Delivery Status
              </p>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mt-0.5">
                {headlineStatus}
              </h2>
            </div>

            {!isTerminalStatus && statusNorm !== "delivered" && (
              <div className="inline-flex items-center gap-2 bg-emerald-50/80 border border-emerald-200/70 px-3.5 py-1.5 rounded-xl text-emerald-900 w-fit">
                <Calendar className="h-4 w-4 text-emerald-600 shrink-0" />
                <p className="text-xs font-semibold">
                  Expected Delivery:{" "}
                  <span className="font-extrabold text-emerald-950">
                    {formatDeliveryDateLabel(order.shipment, order.createdAt)}
                  </span>
                </p>
              </div>
            )}
            {statusNorm === "delivered" && (
              <div className="inline-flex items-center gap-2 bg-emerald-50/80 border border-emerald-200/70 px-3.5 py-1.5 rounded-xl text-emerald-900 w-fit">
                <Calendar className="h-4 w-4 text-emerald-600 shrink-0" />
                <p className="text-xs font-semibold">
                  Delivered on{" "}
                  <span className="font-extrabold text-emerald-950">
                    {formatDate(
                      ([...(order.timeline || [])].reverse().find((ev: any) => String(ev?.status || "").trim().toLowerCase() === "delivered")?.timestamp) ||
                        order.createdAt
                    )}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Courier & AWB Details Banner */}
          {order.shipment?.trackingNumber && (
            <div className="mt-5 bg-orange-50/60 rounded-xl border border-orange-200/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-orange-500 text-white flex items-center justify-center shrink-0">
                  <Truck size={16} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Courier: {order.shipment.carrier || "Standard Dispatch"}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 font-mono">
                    <span>
                      AWB: <span className="font-bold text-slate-900">{order.shipment.trackingNumber}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(order.shipment?.trackingNumber || "", "AWB Number")}
                      title="Copy AWB Number"
                      aria-label="Copy AWB Number"
                      className="text-slate-400 hover:text-slate-800 transition cursor-pointer"
                    >
                      <Copy size={12} />
                    </button>
                  </div>
                </div>
              </div>

              {order.shipment.trackingUrl && (
                <a
                  href={order.shipment.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-orange-700 border border-orange-200 hover:bg-orange-50 rounded-lg text-xs font-bold transition shadow-2xs self-start sm:self-auto"
                >
                  Track on Courier Site
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          )}

          {/* Step-by-Step Tracking Milestones */}
          <div className="mt-6">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-5">
              Tracking Milestones
            </h3>
            <OrderTrackingStepper status={currentStatus} timeline={order.timeline} />
          </div>

          {/* Live Order Timeline & Updates Log */}
          {Array.isArray(order.timeline) && order.timeline.length > 0 && (
            <div className="mt-7 pt-6 border-t border-slate-100">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3.5">
                Order Updates &amp; Timeline
              </h3>
              <div className="space-y-3">
                {[...order.timeline].reverse().map((ev: any, idx: number) => {
                  const evTime = ev.createdAt || ev.timestamp || ev.time;
                  const formattedTime = evTime
                    ? new Date(evTime).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "";
                  return (
                    <div key={ev.id || idx} className="flex items-start gap-3 text-xs">
                      <span
                        className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                          idx === 0 ? "bg-orange-500 ring-4 ring-orange-100" : "bg-slate-300"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800">{ev.message}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {ev.status ? `${ev.status} · ` : ""}
                          {formattedTime}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ══════════════════════════════════════════════════════════════
            CARD 2: 2-COLUMN ORDER DETAILS (ITEMS, ADDRESS, PRICING, PAYMENT)
           ══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Left Column (Items & Delivery Address) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Ordered Products Card */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <Package size={14} className="text-slate-400" />
                  Items in this order ({products.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {products.map((item: any, idx: number) => {
                  const size =
                    item.selectedSize ||
                    item.size ||
                    item.size_name ||
                    item.sizeName ||
                    "";
                  const color =
                    item.selectedColor ||
                    item.color ||
                    "";

                  return (
                    <div key={idx} className="p-4 sm:p-5 flex gap-4 items-center">
                      <div className="relative h-20 w-16 sm:h-22 sm:w-20 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 shrink-0">
                        {item.image && item.image !== "null" ? (
                          <Image
                            src={item.image}
                            alt={item.title || item.name || "Product"}
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full text-slate-200">
                            <Package size={24} />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-3">
                          <div>
                            {item.productId || item.id ? (
                              <Link
                                href={getProductUrl({ ...item, id: item.productId || item.id || 0 })}
                                className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 hover:text-orange-600 transition"
                              >
                                {item.title || item.name || "Product Item"}
                              </Link>
                            ) : (
                              <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2">
                                {item.title || item.name || "Product Item"}
                              </h3>
                            )}

                            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                              {Boolean(color) && color !== "Default" && (
                                <span className="bg-slate-100 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-700 capitalize">
                                  Color: <span className="font-bold text-slate-900">{color}</span>
                                </span>
                              )}
                              {Boolean(size) && size !== "N/A" && (
                                <span className="bg-slate-100 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-700">
                                  Size: <span className="font-bold text-slate-900">{size}</span>
                                </span>
                              )}
                              <span className="bg-slate-100 px-2 py-0.5 rounded-md text-[11px] font-medium text-slate-700">
                                Qty: <span className="font-bold text-slate-900">{item.quantity || 1}</span>
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-sm sm:text-base font-black text-slate-900">
                              ₹{Number(
                                item.subtotal ||
                                  (item.priceAtPurchase || item.price || 0) * (item.quantity || 1)
                              ).toLocaleString("en-IN")}
                            </p>
                            <p className="text-[10px] font-medium text-slate-400 mt-0.5">
                              ₹{Number(item.priceAtPurchase || item.price || 0).toLocaleString("en-IN")} / unit
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Refunds Card (If refunds exist) */}
            {order.refunds && order.refunds.length > 0 && (
              <section className="bg-purple-50/70 border border-purple-200 rounded-2xl p-5 shadow-2xs space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center">
                    <RotateCcw size={14} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-purple-950">Refund Processed</h3>
                    <p className="text-[11px] text-purple-700">Money has been refunded to your original payment method.</p>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  {order.refunds.map((ref) => (
                    <div
                      key={ref.id}
                      className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-purple-100 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          Refund Amount: ₹{Number(ref.amount).toLocaleString("en-IN")}
                        </p>
                        <p className="text-[10px] text-slate-400">Reason: {ref.reason}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
                        {ref.status || "Completed"}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Delivery Address Card */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6">
              <h3 className="text-xs font-bold text-slate-800 mb-3 uppercase tracking-wider flex items-center gap-2">
                <MapPin size={14} className="text-slate-400" />
                Delivery Address
              </h3>
              <div className="text-xs space-y-1 text-slate-600 leading-relaxed">
                <p className="font-bold text-slate-900 text-sm">
                  {order.shippingAddress?.fullName || order.customer?.name || "Customer"}
                </p>
                <p>
                  {order.shippingAddress?.address_line1 ||
                    order.shippingAddress?.addressLine1 ||
                    order.shippingAddress?.houseNo}
                </p>
                {(order.shippingAddress?.address_line2 ||
                  order.shippingAddress?.addressLine2 ||
                  order.shippingAddress?.roadArea) && (
                  <p>
                    {order.shippingAddress?.address_line2 ||
                      order.shippingAddress?.addressLine2 ||
                      order.shippingAddress?.roadArea}
                  </p>
                )}
                <p>
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} -{" "}
                  {order.shippingAddress?.pincode}
                </p>
                <p className="font-bold text-slate-800 pt-1.5 flex items-center gap-1.5">
                  <Phone size={12} className="text-slate-400" />
                  Phone: {order.shippingAddress?.phone || order.customer?.phone || "N/A"}
                </p>
              </div>
            </section>
          </div>

          {/* Right Column (Price Breakdown & Payment Summary) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Price Breakdown */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6">
              <h3 className="text-xs font-bold text-slate-800 mb-4 uppercase tracking-wider">
                Price Breakdown
              </h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Items Subtotal</span>
                  <span className="text-slate-900 font-bold">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Delivery Charges</span>
                  {(() => {
                    const shipFee = Number(
                      order.shippingFee ??
                        (Number(order.totalAmount) > subtotal
                          ? Number(order.totalAmount) - subtotal
                          : 0)
                    );
                    return (
                      <span className={`font-bold ${shipFee > 0 ? "text-slate-900" : "text-emerald-600"}`}>
                        {shipFee > 0 ? `₹${shipFee.toLocaleString("en-IN")}` : "FREE"}
                      </span>
                    );
                  })()}
                </div>
                {Number(order.codFee ?? order.shipment?.codFee ?? 0) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">COD Handling Fee</span>
                    <span className="text-slate-900 font-bold">
                      ₹{Number(order.codFee ?? order.shipment?.codFee ?? 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500 font-medium">Taxes & GST</span>
                  <span className="text-slate-900 font-bold">Included</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Total Amount
                  </span>
                  <span className="text-lg font-black text-slate-900">
                    ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </section>

            {/* Payment Details */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6">
              <h3 className="text-xs font-bold text-slate-800 mb-3.5 uppercase tracking-wider flex items-center gap-2">
                <CreditCard size={14} className="text-slate-400" />
                Payment Summary
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Payment Method
                  </p>
                  <p className="text-xs font-bold text-slate-800 uppercase mt-0.5">
                    {(order.paymentMethod || "").toLowerCase() === "cod"
                      ? "Cash on Delivery (COD)"
                      : order.paymentMethod}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Payment Status
                  </p>
                  {(() => {
                    const ps = (order.paymentStatus || "pending").trim().toLowerCase();
                    const psClass =
                      ps === "paid"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : ps === "refunded" || ps === "partially refunded"
                          ? "bg-purple-50 text-purple-700 border border-purple-200"
                          : ps === "failed"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200";
                    return (
                      <span
                        className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${psClass}`}
                      >
                        {order.paymentStatus || "Pending"}
                      </span>
                    );
                  })()}
                </div>
                {order.razorpayPaymentId && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Transaction ID
                    </p>
                    <p className="text-[11px] font-mono text-slate-600 break-all bg-slate-50 p-2 rounded-lg mt-0.5 border border-slate-100">
                      {order.razorpayPaymentId}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Customer Care / Help Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-2 shadow-2xs">
              <div className="flex items-center gap-2 text-slate-900">
                <HelpCircle size={15} className="text-orange-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  Need Help With Order?
                </h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Have questions about your delivery or return? Our support team is here to assist.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/faq"
                  className="inline-block text-xs font-bold text-orange-600 hover:text-orange-700 transition"
                >
                  Visit Help Center &amp; FAQs →
                </Link>
                <a
                  href={`mailto:support@mababaclothing.com?subject=${encodeURIComponent(`Help with Order #${order.id}`)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 transition"
                >
                  <Mail size={13} />
                  Email Support
                </a>
              </div>
            </div>
          </div>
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
            const merged = updated && updated.products ? updated : { ...order, ...updated };
            setOrder(merged);
            const user = getStoredUser();
            if (user && typeof window !== "undefined") {
              try {
                const rawKey = `mababa_orders_cache_${user.id}`;
                const raw = localStorage.getItem(rawKey);
                if (raw) {
                  const list: Order[] = JSON.parse(raw);
                  const nextList = list.map((o) => (String(o.id) === String(order.id) ? merged : o));
                  localStorage.setItem(rawKey, JSON.stringify(nextList));
                }
              } catch {
                // ignore cache write failure
              }
            }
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
