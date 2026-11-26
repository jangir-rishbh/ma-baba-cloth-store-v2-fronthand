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
  XCircle,
} from "lucide-react";
import type { Order, OrderProduct } from "@/types/order";
import CustomerOrderActionsModal from "../CustomerOrderActions";

// ─── Helpers ────────────────────────────────────────────────────────────────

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
  { label: "Order Placed",     Icon: Package },
  { label: "Dispatched",       Icon: Clock },
  { label: "Out for Delivery", Icon: MapPin },
  { label: "Delivered",        Icon: CheckCircle2 },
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

  if (isCancelled) {
    return (
      <div className="px-5 py-2.5 bg-rose-50/70 border-t border-rose-100 flex items-center justify-center gap-2">
        <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
        <span className="text-xs font-bold text-rose-700">Order Cancelled</span>
      </div>
    );
  }

  if (isRefunded) {
    return (
      <div className="px-5 py-2.5 bg-purple-50/70 border-t border-purple-100 flex items-center justify-center gap-2">
        <RotateCcw className="h-4 w-4 text-purple-600 shrink-0" />
        <span className="text-xs font-bold text-purple-800">Refund Processed to Original Payment Method</span>
      </div>
    );
  }

  if (isReturnRequested) {
    return (
      <div className="px-5 py-2.5 bg-amber-50/70 border-t border-amber-100 flex items-center justify-center gap-2">
        <Clock className="h-4 w-4 text-amber-600 shrink-0" />
        <span className="text-xs font-bold text-amber-800">Return / Exchange Request Under Review</span>
      </div>
    );
  }

  const progress = activeStep === 0 ? 0 : (activeStep / (STEPS.length - 1)) * 100;

  return (
    <div className="px-5 py-3.5 bg-white border-t border-slate-100">
      <div className="relative flex items-center justify-between">
        {/* Base connecting line */}
        <div className="absolute left-[16px] right-[16px] top-[13px] h-[2px] bg-slate-100 z-0" />
        {/* Active progress line */}
        <div
          className="absolute left-[16px] top-[13px] h-[2px] bg-orange-500 z-0 transition-all duration-700"
          style={{ width: `calc(${progress}% - 32px * ${progress / 100})` }}
        />

        {STEPS.map((step, i) => {
          const Icon = step.Icon;
          const done    = i < activeStep;
          const current = i === activeStep;
          return (
            <div key={i} className="relative z-10 flex flex-col items-center" style={{ flex: 1 }}>
              <div
                className={[
                  "flex h-6.5 w-6.5 items-center justify-center rounded-full border-2 transition-all duration-300",
                  done
                    ? "border-orange-500 bg-orange-500 text-white"
                    : current
                      ? "border-orange-500 bg-white text-orange-600 ring-3 ring-orange-100 shadow-2xs"
                      : "border-slate-200 bg-white text-slate-300",
                ].join(" ")}
              >
                {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Icon className="h-3 w-3" />}
              </div>
              <p
                className={[
                  "text-center text-[10px] font-bold mt-1.5 whitespace-nowrap",
                  done || current ? "text-slate-900" : "text-slate-400",
                ].join(" ")}
              >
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
    s === "paid"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : s === "pending"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : s === "failed"
          ? "bg-rose-50 text-rose-700 border-rose-200"
          : s === "refunded"
            ? "bg-purple-50 text-purple-700 border-purple-200"
            : "bg-slate-50 text-slate-600 border-slate-200";
  const icon = s === "paid" ? "✓ " : s === "failed" ? "✗ " : s === "refunded" ? "↩ " : "⏳ ";
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${styles}`}
    >
      {icon}
      {status}
    </span>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function OrderCard({ order, index }: { order: Order; index: number }) {
  const [currentStatus, setCurrentStatus] = useState(order.orderStatus);
  const [actionModal, setActionModal] = useState<"cancel" | "return" | null>(null);

  const products = (order.products || []) as OrderProduct[];
  const totalQty = products.reduce((s, p) => s + (p.quantity || 1), 0);
  const normalizedStatus = (currentStatus || "").toLowerCase();
  const isDelivered = normalizedStatus === "delivered";
  const isCancelled = normalizedStatus === "cancelled";
  const canCancel = normalizedStatus === "pending" || normalizedStatus === "placed";

  const visibleItems = products.slice(0, 2);
  const hiddenCount = products.length - visibleItems.length;

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.35, ease: "easeOut" }}
        className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs hover:shadow-md transition-all duration-300 overflow-hidden"
      >
        {/* ── Header ───────────────────────────────────── */}
        <div className="bg-slate-50/70 px-5 py-4 border-b border-slate-100">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Order ID</p>
                <p className="text-xs font-mono font-bold text-slate-900 mt-0.5">
                  #{String(order.id)}
                </p>
              </div>

              <div className="hidden sm:block w-px h-6 bg-slate-200" />

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Placed On</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">{formatDate(order.createdAt)}</p>
              </div>

              <div className="hidden sm:block w-px h-6 bg-slate-200" />

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Items</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">
                  {products.length} {products.length === 1 ? "product" : "products"} · Qty {totalQty}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end items-start gap-1">
              <span className="text-base sm:text-lg font-black text-slate-900 leading-none">
                ₹{Number(order.totalAmount).toLocaleString("en-IN")}
              </span>
              <PaymentBadge status={order.paymentStatus} />
            </div>
          </div>

          {/* Delivery Status Sub-line */}
          {!isDelivered && !isCancelled && (
            <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-xs text-slate-600">
              <Truck className="h-3.5 w-3.5 text-orange-500 shrink-0" />
              <span>
                {order.shipment?.carrier ? (
                  <>
                    Dispatched via <strong className="text-slate-900 font-bold">{order.shipment.carrier}</strong>{" "}
                    (AWB: {order.shipment.trackingNumber})
                  </>
                ) : (
                  <>
                    Expected delivery by{" "}
                    <strong className="text-slate-900 font-extrabold">{getExpectedDelivery(order.createdAt)}</strong>
                  </>
                )}
              </span>
            </div>
          )}

          {isDelivered && (
            <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>Delivered on {formatDate(order.createdAt)}</span>
            </div>
          )}
        </div>

        {/* ── Progress Tracker ─────────────────────────── */}
        <OrderTracker status={currentStatus} />

        {/* ── Product Items ────────────────────────────── */}
        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {visibleItems.map((item, idx) => (
            <div key={idx} className="p-4 sm:p-5 flex gap-4 items-center group">
              <div className="relative h-20 w-16 sm:h-22 sm:w-20 shrink-0 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                {item.image && item.image !== "null" ? (
                  <Image
                    src={item.image}
                    alt={item.title || "Product"}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="80px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-300">
                    <Package className="h-7 w-7" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                {item.productId ? (
                  <Link
                    href={`/product/${item.productId}`}
                    className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 hover:text-orange-600 transition"
                  >
                    {item.title || "Product Item"}
                  </Link>
                ) : (
                  <h3 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2">
                    {item.title || "Product Item"}
                  </h3>
                )}

                <div className="mt-1.5 flex flex-wrap gap-1.5 text-slate-600">
                  {item.selectedSize && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                      Size: {item.selectedSize}
                    </span>
                  )}
                  {item.selectedColor && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 capitalize">
                      Color: {item.selectedColor}
                    </span>
                  )}
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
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
            <div className="px-5 py-2.5 text-center bg-slate-50/50">
              <p className="text-xs text-slate-500 font-bold">
                +{hiddenCount} more {hiddenCount === 1 ? "item" : "items"}
              </p>
            </div>
          )}
        </div>

        {/* ── Footer Actions ───────────────────────────── */}
        <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* 1. Return/Exchange Trigger for Delivered */}
            {isDelivered && (
              <button
                type="button"
                onClick={() => setActionModal("return")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs active:scale-95 cursor-pointer"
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition shadow-2xs active:scale-95 cursor-pointer"
              >
                <XCircle className="h-3.5 w-3.5 text-rose-500" />
                Cancel Order
              </button>
            )}
          </div>

          <Link
            href={`/orders/${order.id}/track`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 transition shadow-2xs active:scale-95 ml-auto sm:ml-0"
          >
            <Truck className="h-3.5 w-3.5 text-orange-400" />
            Track Order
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
