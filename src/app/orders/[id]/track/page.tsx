"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  Package,
  Truck,
  Calendar,
  CheckCircle2,
  Clock,
  Box,
  MapPin,
  Loader2,
  XCircle,
  RotateCcw,
  ExternalLink,
  Printer,
  CreditCard,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { fetchOrderDetails } from "@/lib/orders";
import type { Order } from "@/types/order";
import CustomerOrderActionsModal from "@/components/orders/CustomerOrderActions";
import CustomerInvoiceModal from "@/components/orders/CustomerInvoiceModal";

type TrackingStep = {
  label: string;
  status: string;
  icon: LucideIcon;
  aliases?: string[];
};

const MAIN_TRACKING_STEPS: TrackingStep[] = [
  { label: "Pending", status: "Pending", icon: Clock },
  { label: "Placed", status: "Placed", icon: Package },
  { label: "Shipped", status: "Shipped", icon: Truck },
  {
    label: "Out for Delivery",
    status: "Out for Delivery",
    icon: MapPin,
    aliases: ["Out For Delivery"],
  },
  { label: "Delivered", status: "Delivered", icon: CheckCircle2 },
];

const TERMINAL_TRACKING_STEPS: TrackingStep[] = [
  { label: "Cancelled", status: "Cancelled", icon: XCircle },
  { label: "Refunded", status: "Refunded", icon: RotateCcw },
  { label: "Return Requested", status: "Return Requested", icon: RotateCcw },
];

function matchesStep(step: TrackingStep, status: string) {
  const normalized = status.trim().toLowerCase();
  if (step.status.toLowerCase() === normalized) return true;
  return step.aliases?.some((alias) => alias.toLowerCase() === normalized) ?? false;
}

function findMainStepIndex(status: string) {
  return MAIN_TRACKING_STEPS.findIndex((step) => matchesStep(step, status));
}

function getDisplayStatus(status: string) {
  const mainStep = MAIN_TRACKING_STEPS.find((step) => matchesStep(step, status));
  if (mainStep) return mainStep.label;

  const terminalStep = TERMINAL_TRACKING_STEPS.find((step) => matchesStep(step, status));
  if (terminalStep) return terminalStep.label;

  return status;
}

function buildTrackingSteps(status: string) {
  const normalized = status.trim().toLowerCase();
  const isCancelled = normalized === "cancelled";
  const isRefunded = normalized === "refunded";
  const isReturnRequested = normalized === "return requested" || normalized === "return_requested";
  const mainIndex = findMainStepIndex(status);
  const isDelivered = mainIndex === MAIN_TRACKING_STEPS.length - 1;

  const steps: Array<TrackingStep & { isCompleted: boolean; isCurrent: boolean }> =
    MAIN_TRACKING_STEPS.map((step, idx) => ({
      ...step,
      isCompleted: isRefunded
        ? true
        : isCancelled
          ? idx === 0
          : isReturnRequested
            ? true
            : mainIndex >= 0 && (idx < mainIndex || (idx === mainIndex && isDelivered)),
      isCurrent:
        !isCancelled &&
        !isRefunded &&
        !isReturnRequested &&
        mainIndex >= 0 &&
        idx === mainIndex &&
        !isDelivered,
    }));

  if (isCancelled) {
    steps.push({
      ...TERMINAL_TRACKING_STEPS[0],
      isCompleted: true,
      isCurrent: true,
    });
  } else if (isRefunded) {
    steps.push({
      ...TERMINAL_TRACKING_STEPS[1],
      isCompleted: true,
      isCurrent: true,
    });
  } else if (isReturnRequested) {
    steps.push({
      ...TERMINAL_TRACKING_STEPS[2],
      isCompleted: true,
      isCurrent: true,
    });
  }

  return steps;
}

function isSegmentHighlighted(
  steps: Array<{ isCompleted: boolean; isCurrent: boolean }>,
  index: number
) {
  const next = steps[index + 1];
  if (!next) return false;
  return next.isCompleted || next.isCurrent;
}

function getSegmentColor(label: string) {
  if (label === "Cancelled") return "bg-rose-500";
  if (label === "Refunded") return "bg-purple-500";
  if (label === "Return Requested") return "bg-amber-500";
  return "bg-slate-900";
}

export default function UnifiedTrackAndDetailsPage({ params }: { params: Promise<{ id: string }> }) {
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

  const currentStatus = order.orderStatus || "Pending";
  const displayStatus = getDisplayStatus(currentStatus);
  const trackingSteps = buildTrackingSteps(currentStatus);
  const statusNorm = currentStatus.trim().toLowerCase();
  const isTerminalStatus = ["cancelled", "refunded", "return requested", "return_requested"].includes(statusNorm);
  const isCancelled = statusNorm === "cancelled";
  const canCancel = statusNorm === "pending" || statusNorm === "placed";
  const canReturn = statusNorm === "delivered";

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
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans">
      <div className="max-w-5xl mx-auto px-4 pt-8 sm:pt-12">
        {/* Navigation & Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors group"
          >
            <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to My Orders
          </Link>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setShowInvoice(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold rounded-xl transition shadow-2xs"
            >
              <Printer size={14} />
              Invoice
            </button>

            {canCancel && (
              <button
                type="button"
                onClick={() => setActionModal("cancel")}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold rounded-xl transition shadow-2xs"
              >
                <XCircle size={14} />
                Cancel Order
              </button>
            )}

            {canReturn && (
              <button
                type="button"
                onClick={() => setActionModal("return")}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition shadow-2xs"
              >
                <RotateCcw size={14} />
                Return / Exchange
              </button>
            )}
          </div>
        </div>

        {/* Order Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Order #{String(order.id).toUpperCase()}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                  isCancelled
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : statusNorm === "delivered"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-blue-50 text-blue-700 border border-blue-200"
                }`}
              >
                {displayStatus}
              </span>
            </div>
            <p className="text-slate-500 mt-1 font-medium text-xs sm:text-sm">
              Placed on {formatDate(order.createdAt)} · Total {products.length}{" "}
              {products.length === 1 ? "item" : "items"}
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
              Total Amount
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            SECTION 1: LIVE DELIVERY TRACKING & STATUS
           ══════════════════════════════════════════════════════════════ */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Delivery Status
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight mt-0.5">
                {displayStatus}
              </h2>
            </div>

            {!isTerminalStatus && statusNorm !== "delivered" && (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl text-emerald-800">
                <Calendar className="h-4 w-4 text-emerald-600 shrink-0" />
                <p className="text-xs sm:text-sm font-bold">
                  Expected Delivery:{" "}
                  <span className="font-black text-emerald-950">
                    {getExpectedDelivery(order.createdAt)}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Courier & AWB Details Banner */}
          {order.shipment?.trackingNumber && (
            <div className="mt-6 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-orange-500 text-white flex items-center justify-center shrink-0">
                  <Truck size={18} />
                </div>
                <div>
                  <p className="text-xs font-black text-orange-950 uppercase tracking-wide">
                    Courier: {order.shipment.carrier || "Standard Dispatch"}
                  </p>
                  <p className="text-xs text-orange-800 font-mono mt-0.5">
                    AWB: <span className="font-bold">{order.shipment.trackingNumber}</span>
                  </p>
                </div>
              </div>

              {order.shipment.trackingUrl && (
                <a
                  href={order.shipment.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white text-orange-700 border border-orange-200 hover:bg-orange-50 rounded-lg text-xs font-bold transition shadow-2xs self-start sm:self-auto"
                >
                  Track on Courier Site
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          )}

          {/* Step-by-Step Tracking Milestones */}
          <div className="mt-8">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">
              Tracking Milestones
            </h3>

            {/* Desktop Horizontal View */}
            <div className="hidden md:flex items-start justify-between relative">
              {trackingSteps.map((step, idx) => {
                const Icon = step.icon;
                const isTerminal = ["Cancelled", "Refunded", "Return Requested"].includes(step.label);
                const completedClass = isTerminal
                  ? step.label === "Cancelled"
                    ? "bg-rose-600 border-rose-600 text-white shadow-md shadow-rose-200"
                    : step.label === "Refunded"
                      ? "bg-purple-600 border-purple-600 text-white shadow-md shadow-purple-200"
                      : "bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-200"
                  : "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-200";
                const segmentHighlighted = isSegmentHighlighted(trackingSteps, idx);
                const nextStep = trackingSteps[idx + 1];

                return (
                  <div key={step.label} className="flex-1 flex flex-col items-center text-center relative group">
                    {/* Connecting Bar */}
                    {idx < trackingSteps.length - 1 && (
                      <div
                        className="absolute top-5 left-1/2 w-full h-1 -translate-y-1/2 z-0"
                        style={{ paddingLeft: "1.5rem", paddingRight: "1.5rem" }}
                      >
                        <div
                          className={`w-full h-1 rounded-full transition-all duration-500 ${
                            segmentHighlighted
                              ? getSegmentColor(nextStep?.label || "")
                              : "bg-slate-100"
                          }`}
                        />
                      </div>
                    )}

                    {/* Step Icon */}
                    <div
                      className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-500 ${
                        step.isCompleted || step.isCurrent
                          ? completedClass
                          : "border-slate-100 bg-white text-slate-300"
                      } ${step.isCurrent ? "scale-110 ring-4 ring-slate-100" : ""}`}
                    >
                      {step.isCompleted && !step.isCurrent ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <Icon size={18} />
                      )}
                    </div>

                    {/* Step Label */}
                    <div className="mt-3">
                      <p
                        className={`text-xs font-bold uppercase tracking-wide whitespace-nowrap ${
                          step.isCompleted || step.isCurrent
                            ? "text-slate-900"
                            : "text-slate-300"
                        }`}
                      >
                        {step.label}
                      </p>
                      {step.isCurrent && (
                        <span
                          className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[8px] font-black uppercase ${
                            isTerminal
                              ? step.label === "Cancelled"
                                ? "bg-rose-50 text-rose-600"
                                : "bg-purple-50 text-purple-600"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          Current
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mobile Vertical View */}
            <div className="md:hidden space-y-2">
              {trackingSteps.map((step, idx) => {
                const Icon = step.icon;
                const isTerminal = ["Cancelled", "Refunded", "Return Requested"].includes(step.label);
                const completedClass = isTerminal
                  ? step.label === "Cancelled"
                    ? "bg-rose-600 border-rose-600 text-white shadow-md shadow-rose-200"
                    : step.label === "Refunded"
                      ? "bg-purple-600 border-purple-600 text-white shadow-md shadow-purple-200"
                      : "bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-200"
                  : "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-200";
                const segmentHighlighted = isSegmentHighlighted(trackingSteps, idx);
                const nextStep = trackingSteps[idx + 1];

                return (
                  <div key={step.label} className="relative flex items-start gap-4">
                    <div className="flex w-8 shrink-0 flex-col items-center">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-500 ${
                          step.isCompleted || step.isCurrent
                            ? completedClass
                            : "border-slate-100 bg-white text-slate-300"
                        } ${step.isCurrent ? "scale-110 ring-4 ring-slate-100" : ""}`}
                      >
                        {step.isCompleted && !step.isCurrent ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          <Icon size={14} />
                        )}
                      </div>

                      {idx < trackingSteps.length - 1 && (
                        <div className="relative my-1 h-8 w-0.5">
                          <div className="absolute inset-0 rounded-full bg-slate-100" />
                          {segmentHighlighted && (
                            <div
                              className={`absolute inset-0 rounded-full transition-all duration-500 ${getSegmentColor(
                                nextStep.label
                              )}`}
                            />
                          )}
                        </div>
                      )}
                    </div>

                    <div className="min-h-[2.5rem] py-1">
                      <p
                        className={`text-xs font-bold uppercase tracking-wide ${
                          step.isCompleted || step.isCurrent
                            ? "text-slate-900"
                            : "text-slate-300"
                        }`}
                      >
                        {step.label}
                      </p>
                      {step.isCurrent && (
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[8px] font-black uppercase ${
                            isTerminal
                              ? step.label === "Cancelled"
                                ? "bg-rose-50 text-rose-600"
                                : "bg-purple-50 text-purple-600"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          Currently Here
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            SECTION 2: ORDER DETAILS (ITEMS, PRICING, ADDRESS, PAYMENT)
           ══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Ordered Products Card */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Package size={15} className="text-slate-500" />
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
                    <div key={idx} className="p-6 flex gap-5">
                      <div className="relative h-24 w-20 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 shrink-0">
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
                            <Package size={28} />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <h3 className="font-bold text-slate-900 text-sm line-clamp-2">
                              {item.title || item.name || "Product Item"}
                            </h3>

                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                              {Boolean(color) && color !== "Default" && (
                                <span className="bg-slate-100 px-2.5 py-0.5 rounded-md text-slate-700 capitalize">
                                  Color: <span className="font-extrabold text-slate-900">{color}</span>
                                </span>
                              )}
                              {Boolean(size) && size !== "N/A" && (
                                <span className="bg-slate-100 px-2.5 py-0.5 rounded-md text-slate-700">
                                  Size: <span className="font-extrabold text-slate-900">{size}</span>
                                </span>
                              )}
                              <span className="bg-slate-100 px-2.5 py-0.5 rounded-md text-slate-700">
                                Qty: <span className="font-extrabold text-slate-900">{item.quantity || 1}</span>
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-base font-black text-slate-900">
                              ₹{Number(
                                item.subtotal ||
                                  (item.priceAtPurchase || item.price || 0) * (item.quantity || 1)
                              ).toLocaleString("en-IN")}
                            </p>
                            <p className="text-[10px] font-bold text-slate-400 mt-0.5">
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
                    <div
                      key={ref.id}
                      className="flex justify-between items-center p-3 bg-white rounded-xl border border-purple-100 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          Refund Amount: ₹{Number(ref.amount).toLocaleString("en-IN")}
                        </p>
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

            {/* Price Breakdown */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Price Breakdown
                </h2>
              </div>
              <div className="p-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Items Subtotal</span>
                  <span className="text-slate-900 font-bold">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Delivery Charges</span>
                  <span className="text-emerald-600 font-bold">
                    {Number(order.totalAmount) > subtotal ? `₹${Number(order.totalAmount) - subtotal}` : "FREE"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 font-medium">Taxes & GST</span>
                  <span className="text-slate-900 font-bold">Included</span>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-sm font-black text-slate-900 uppercase tracking-wider">
                    Grand Total
                  </span>
                  <span className="text-xl font-black text-slate-900">
                    ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar Area */}
          <aside className="space-y-6">
            {/* Delivery Address */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
              <h3 className="text-xs font-black text-slate-900 mb-4 uppercase tracking-wider flex items-center gap-2">
                <MapPin size={15} className="text-slate-400" />
                Delivery Address
              </h3>
              <div className="text-xs space-y-1.5 text-slate-600 leading-relaxed">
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
                <p className="font-bold text-slate-800 pt-1">
                  Phone: {order.shippingAddress?.phone || order.customer?.phone || "N/A"}
                </p>
              </div>
            </section>

            {/* Payment Details */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
              <h3 className="text-xs font-black text-slate-900 mb-4 uppercase tracking-wider flex items-center gap-2">
                <CreditCard size={15} className="text-slate-400" />
                Payment Summary
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Payment Method
                  </p>
                  <p className="text-sm font-bold text-slate-800 uppercase mt-0.5">
                    {order.paymentMethod}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Payment Status
                  </p>
                  <p className="text-sm font-bold text-slate-800 capitalize mt-0.5">
                    {order.paymentStatus}
                  </p>
                </div>
                {order.razorpayPaymentId && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Transaction ID
                    </p>
                    <p className="text-[11px] font-mono text-slate-600 break-all bg-slate-50 p-2 rounded-lg mt-0.5">
                      {order.razorpayPaymentId}
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Customer Care / Help Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider">
                Need Help With Order?
              </h4>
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
