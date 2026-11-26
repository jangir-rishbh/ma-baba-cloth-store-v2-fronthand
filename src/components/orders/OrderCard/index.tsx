"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  ChevronRight,
  RotateCcw,
  Star,
  XCircle,
} from "lucide-react";
import type { Order, OrderProduct } from "@/types/order";
import CustomerOrderActionsModal from "../CustomerOrderActions";

// ─── helpers ────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  if (!iso) return "N/A";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch { return "N/A"; }
}

function getExpectedDelivery(iso: string) {
  if (!iso) return "N/A";
  try {
    const d = new Date(iso);
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch { return "N/A"; }
}

// ─── Order Progress Tracker ──────────────────────────────────────────────────

const STEPS = [
  { label: "Order\nPlaced",       Icon: Package },
  { label: "Dispatched",          Icon: Clock },
  { label: "Out for\nDelivery",   Icon: MapPin },
  { label: "Delivered",           Icon: CheckCircle2 },
];

function getActiveStep(status: string): number {
  const s = (status || "").toLowerCase().replace(/\s+/g, "_");
  if (s === "delivered") return 3;
  if (s === "out_for_delivery") return 2;
  if (s === "shipped" || s === "dispatched") return 1;
  if (s === "cancelled" || s === "refunded") return -1;
  return 0;
}

function OrderTracker({ status }: { status: string }) {
  const activeStep = getActiveStep(status);
  const isCancelled = status?.toLowerCase() === "cancelled";
  const isRefunded  = status?.toLowerCase() === "refunded";
  const isReturnRequested = status?.toLowerCase() === "return requested" || status?.toLowerCase() === "return_requested";

  if (isCancelled || isRefunded || isReturnRequested) {
    return (
      <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-center">
        <p className={`text-xs font-bold tracking-wide ${
          isCancelled ? "text-rose-600" : isRefunded ? "text-purple-600" : "text-amber-600"
        }`}>
          {isCancelled
            ? "❌ Order Cancelled"
            : isRefunded
              ? "↩ Order Refunded"
              : "⏳ Return Request Under Review"}
        </p>
      </div>
    );
  }

  const progress = activeStep === 0 ? 0 : (activeStep / (STEPS.length - 1)) * 100;

  return (
    <div className="px-5 py-4 bg-slate-50/60 border-t border-slate-100">
      <div className="relative flex items-start justify-between">
        {/* base line */}
        <div className="absolute left-[14px] right-[14px] top-[14px] h-[2px] bg-slate-200 z-0" />
        {/* active fill */}
        <div
          className="absolute left-[14px] top-[14px] h-[2px] bg-orange-500 z-0 transition-all duration-700"
          style={{ width: `calc(${progress}% - 0px)` }}
        />

        {STEPS.map((step, i) => {
          const Icon = step.Icon;
          const done    = i < activeStep;
          const current = i === activeStep;
          return (
            <div key={i} className="relative z-10 flex flex-col items-center gap-1.5" style={{ flex: 1 }}>
              <div className={[
                "flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all duration-500",
                done    ? "border-orange-500 bg-orange-500 text-white" : "",
                current ? "border-orange-500 bg-white text-orange-500 shadow shadow-orange-200 ring-2 ring-orange-100" : "",
                !done && !current ? "border-slate-300 bg-white text-slate-300" : "",
              ].join(" ")}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <p className={[
                "text-center text-[9px] font-bold leading-tight whitespace-pre-line",
                done || current ? "text-orange-600" : "text-slate-400",
              ].join(" ")}>
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Payment badge ───────────────────────────────────────────────────────────

function PaymentBadge({ status }: { status: string }) {
  const s = (status || "").toLowerCase();
  const styles =
    s === "paid"    ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
    s === "pending" ? "bg-amber-50 text-amber-700 border-amber-200"       :
    s === "failed"  ? "bg-rose-50 text-rose-700 border-rose-200"          :
    s === "refunded"? "bg-purple-50 text-purple-700 border-purple-200"    :
                      "bg-slate-50 text-slate-600 border-slate-200";
  const icon = s === "paid" ? "✓ " : s === "failed" ? "✗ " : s === "refunded" ? "↩ " : "⏳ ";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${styles}`}>
      {icon}{status}
    </span>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function OrderCard({ order, index }: { order: Order; index: number }) {
  const [currentStatus, setCurrentStatus] = useState(order.orderStatus);
  const [actionModal, setActionModal] = useState<"cancel" | "return" | null>(null);

  const products    = (order.products || []) as OrderProduct[];
  const totalQty    = products.reduce((s, p) => s + (p.quantity || 1), 0);
  const normalizedStatus = (currentStatus || "").toLowerCase();
  const isDelivered = normalizedStatus === "delivered";
  const isCancelled = normalizedStatus === "cancelled";
  const canCancel   = normalizedStatus === "pending" || normalizedStatus === "placed";

  const visibleItems = products.slice(0, 2);
  const hiddenCount  = products.length - visibleItems.length;

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.07, duration: 0.45, ease: "easeOut" }}
        className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden hover:shadow-md transition-shadow duration-300"
      >
        {/* ── Header ───────────────────────────────────── */}
        <div className="bg-gradient-to-r from-slate-50 to-slate-100/60 px-5 py-4 border-b border-slate-200">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-wrap gap-x-7 gap-y-1.5">
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Order ID</p>
                <p className="mt-0.5 text-[11px] font-bold text-slate-700 font-mono break-all">
                  #{String(order.id)}
                </p>
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Placed On</p>
                <p className="mt-0.5 text-[11px] font-bold text-slate-700">{formatDate(order.createdAt)}</p>
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Items</p>
                <p className="mt-0.5 text-[11px] font-bold text-slate-700">
                  {products.length} {products.length === 1 ? "product" : "products"} · Qty {totalQty}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <p className="text-base font-black text-slate-900 leading-none">
                ₹{Number(order.totalAmount).toLocaleString("en-IN")}
              </p>
              <PaymentBadge status={order.paymentStatus} />
            </div>
          </div>

          {!isDelivered && !isCancelled && (
            <div className="mt-2.5 flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-orange-500 shrink-0" />
              <p className="text-[11px] text-slate-600 font-medium">
                {order.shipment?.carrier ? (
                  <>Dispatched via <span className="font-bold text-slate-900">{order.shipment.carrier}</span> (AWB: {order.shipment.trackingNumber})</>
                ) : (
                  <>Expected delivery by <span className="font-black text-slate-900">{getExpectedDelivery(order.createdAt)}</span></>
                )}
              </p>
            </div>
          )}
          {isDelivered && (
            <div className="mt-2.5 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <p className="text-[11px] text-emerald-700 font-bold">Delivered on {formatDate(order.createdAt)}</p>
            </div>
          )}
        </div>

        {/* ── Progress Tracker ─────────────────────────── */}
        <OrderTracker status={currentStatus} />

        {/* ── Product Items ────────────────────────────── */}
        <div className="divide-y divide-slate-50">
          {visibleItems.map((item, idx) => (
            <div key={idx} className="p-4 sm:p-5 flex gap-4 group">
              <div className="relative h-20 w-20 sm:h-24 sm:w-[80px] shrink-0 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                {item.image && item.image !== "null" ? (
                  <Image
                    src={item.image}
                    alt={item.title || "Product"}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="80px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-300">
                    <Package className="h-8 w-8" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                  {item.title || "Product Item"}
                </h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {item.selectedSize && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      Size: {item.selectedSize}
                    </span>
                  )}
                  {item.selectedColor && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      Color: {item.selectedColor}
                    </span>
                  )}
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                    Qty: {item.quantity}
                  </span>
                </div>
                <p className="mt-2 text-sm font-black text-slate-900">
                  ₹{Number(item.priceAtPurchase || 0).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          ))}

          {hiddenCount > 0 && (
            <div className="px-5 py-2 text-center bg-slate-50/30">
              <p className="text-[11px] text-slate-500 font-medium">
                +{hiddenCount} more {hiddenCount === 1 ? "item" : "items"}
              </p>
            </div>
          )}
        </div>

        {/* ── Footer Actions ───────────────────────────── */}
        <div className="px-5 py-3.5 bg-slate-50/40 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* 1. Return/Exchange Trigger for Delivered */}
            {isDelivered && (
              <button
                type="button"
                onClick={() => setActionModal("return")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
                Return / Exchange
              </button>
            )}

            {/* 2. Self-service Cancel for Pending / Placed */}
            {canCancel && (
              <button
                type="button"
                onClick={() => setActionModal("cancel")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition shadow-2xs active:scale-95"
              >
                <XCircle className="h-3.5 w-3.5 text-rose-500" />
                Cancel Order
              </button>
            )}

            {/* 3. Track Package Quick Button */}
            {!isCancelled && (
              <Link
                href={`/orders/${order.id}/track`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs active:scale-95"
              >
                <Truck className="h-3.5 w-3.5 text-orange-500" />
                Track
              </Link>
            )}
          </div>

          <Link
            href={`/orders/${order.id}/track`}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-4 py-2 text-[11px] font-bold text-white hover:bg-orange-600 transition shadow-2xs active:scale-95"
          >
            View Details
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </motion.article>

      {/* Customer Action Modal (Cancel / Return) */}
      {actionModal && (
        <CustomerOrderActionsModal
          orderId={order.id}
          orderNumber={String(order.id)}
          type={actionModal}
          onClose={() => setActionModal(null)}
          onSuccess={(updated) => {
            setCurrentStatus(updated.orderStatus || (actionModal === "cancel" ? "Cancelled" : "Return Requested"));
          }}
        />
      )}
    </>
  );
}
