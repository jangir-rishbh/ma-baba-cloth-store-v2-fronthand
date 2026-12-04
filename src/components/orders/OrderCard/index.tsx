"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Package,
  Truck,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  XCircle,
  Copy,
  ExternalLink,
  ShoppingBag,
} from "lucide-react";
import type { Order, OrderProduct } from "@/types/order";
import { getProductUrl } from "@/lib/productUrl";
import { formatDeliveryDateLabel } from "@/lib/delivery";
import { useToast } from "@/components/ui/ToastProvider";
import CustomerOrderActionsModal from "../CustomerOrderActions";
import OrderTrackingStepper from "../OrderTrackingStepper";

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

function getDeliveredTimestamp(order: Order): string {
  const timeline = order.timeline || [];
  const deliveredEntry = [...timeline]
    .reverse()
    .find(
      (ev) =>
        String(ev?.status || "").trim().toLowerCase() === "delivered" &&
        (ev?.createdAt || ev?.timestamp || ev?.time)
    );
  return (
    deliveredEntry?.createdAt ||
    deliveredEntry?.timestamp ||
    deliveredEntry?.time ||
    order.createdAt
  );
}

function getRefundTotal(order: Order): number {
  if (typeof order.totalRefunded === "number" && order.totalRefunded > 0) {
    return order.totalRefunded;
  }
  return (order.refunds || []).reduce((sum, r) => sum + Number(r?.amount || 0), 0);
}

// ─── Order Status Badge ──────────────────────────────────────────────────────

function OrderStatusBadge({ status }: { status: string }) {
  const s = (status || "placed").trim().toLowerCase().replace(/_/g, " ");
  const styles =
    s === "delivered"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : s === "cancelled"
        ? "bg-rose-50 text-rose-700 border-rose-200"
        : s === "refunded"
          ? "bg-purple-50 text-purple-700 border-purple-200"
          : s === "return requested"
            ? "bg-amber-50 text-amber-800 border-amber-200"
            : s === "shipped" || s === "dispatched" || s === "out for delivery"
              ? "bg-blue-50 text-blue-700 border-blue-200"
              : "bg-orange-50 text-orange-700 border-orange-200";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold capitalize ${styles}`}>
      {status || "Placed"}
    </span>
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
          : s === "refunded" || s === "partially refunded"
            ? "bg-purple-50 text-purple-700 border-purple-200"
            : "bg-slate-50 text-slate-600 border-slate-200";
  const icon = s === "paid" ? "✓ " : s === "failed" ? "✗ " : s.includes("refunded") ? "↩ " : "⏳ ";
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
  const { showToast } = useToast();
  const [currentStatus, setCurrentStatus] = useState(order.orderStatus);
  const [actionModal, setActionModal] = useState<"cancel" | "return" | null>(null);

  const products = (order.products || []) as OrderProduct[];
  const totalQty = products.reduce((s, p) => s + (p.quantity || 1), 0);
  const normalizedStatus = (currentStatus || "").trim().toLowerCase().replace(/_/g, " ");
  const isDelivered = normalizedStatus === "delivered";
  const isCancelled = normalizedStatus === "cancelled";
  const isRefunded = normalizedStatus === "refunded";
  const isReturnRequested = normalizedStatus === "return requested";
  const canCancel = normalizedStatus === "pending" || normalizedStatus === "placed";
  const refundTotal = getRefundTotal(order);

  const visibleItems = products.slice(0, 2);
  const hiddenCount = products.length - visibleItems.length;

  const firstBuyAgainUrl =
    products[0] && (products[0].productId || products[0].id)
      ? getProductUrl({ ...products[0], id: products[0].productId || products[0].id || 0 })
      : null;

  const handleCopyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(String(order.id));
      showToast(`Order #${order.id} copied`, "success");
    } catch {
      showToast("Could not copy Order ID", "error");
    }
  };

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
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-xs font-mono font-bold text-slate-900">
                    #{String(order.id)}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyOrderId}
                    title="Copy Order ID"
                    aria-label="Copy Order ID"
                    className="text-slate-400 hover:text-slate-700 transition cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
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

            <div className="flex flex-col sm:items-end items-start gap-1.5">
              <span className="text-base sm:text-lg font-black text-slate-900 leading-none">
                ₹{Number(order.totalAmount).toLocaleString("en-IN")}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <OrderStatusBadge status={currentStatus} />
                <PaymentBadge status={order.paymentStatus} />
              </div>
            </div>
          </div>

          {/* Delivery Status Sub-line */}
          {!isDelivered && !isCancelled && !isRefunded && !isReturnRequested && (
            <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 flex-wrap">
                <Truck className="h-3.5 w-3.5 text-orange-500 shrink-0" />
                <span>
                  {order.shipment?.carrier ? (
                    <>
                      Dispatched via <strong className="text-slate-900 font-bold">{order.shipment.carrier}</strong>
                      {order.shipment.trackingNumber ? ` (AWB: ${order.shipment.trackingNumber})` : ""}
                      {" · "}Est. Delivery:{" "}
                      <strong className="text-slate-900 font-extrabold">
                        {formatDeliveryDateLabel(order.shipment, order.createdAt)}
                      </strong>
                    </>
                  ) : (
                    <>
                      Expected delivery by{" "}
                      <strong className="text-slate-900 font-extrabold">
                        {formatDeliveryDateLabel(order.shipment, order.createdAt)}
                      </strong>
                    </>
                  )}
                </span>
              </span>
              {order.shipment?.trackingUrl && (
                <a
                  href={order.shipment.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 hover:text-orange-700 hover:underline"
                >
                  Track Courier
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}

          {isDelivered && (
            <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>Delivered on {formatDate(getDeliveredTimestamp(order))}</span>
            </div>
          )}

          {(isRefunded || isReturnRequested) && (
            <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-xs font-bold text-purple-700">
              <RotateCcw className="h-3.5 w-3.5 text-purple-600 shrink-0" />
              <span>
                {isRefunded
                  ? refundTotal > 0
                    ? `Refunded ₹${refundTotal.toLocaleString("en-IN")} to original payment method`
                    : "Order refunded to original payment method"
                  : "Return / Exchange request is under review"}
              </span>
            </div>
          )}
        </div>

        {/* ── Progress Tracker (Same milestones as Track Order page) ── */}
        <div className="px-4 sm:px-5 py-3.5 bg-white border-t border-slate-100">
          <OrderTrackingStepper
            status={currentStatus}
            timeline={order.timeline}
            compact
          />
        </div>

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
                {item.productId || item.id ? (
                  <Link
                    href={getProductUrl({ ...item, id: item.productId || item.id || 0 })}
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
                  {item.selectedColor && item.selectedColor !== "Default" && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 capitalize">
                      Color: {item.selectedColor}
                    </span>
                  )}
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                    Qty: {item.quantity}
                  </span>
                </div>

                <div className="mt-2 flex items-baseline gap-2">
                  <p className="text-sm font-black text-slate-900">
                    ₹{(Number(item.priceAtPurchase || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
                  </p>
                  {(item.quantity || 1) > 1 && (
                    <span className="text-[11px] font-semibold text-slate-500">
                      (₹{Number(item.priceAtPurchase || 0).toLocaleString("en-IN")} × {item.quantity})
                    </span>
                  )}
                </div>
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

            {/* 3. Quick Buy Again for Completed / Cancelled Orders */}
            {(isDelivered || isCancelled || isRefunded) && firstBuyAgainUrl && (
              <Link
                href={firstBuyAgainUrl}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs active:scale-95"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-orange-500" />
                Buy Again
              </Link>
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
            const nextStatus = updated.orderStatus || (actionModal === "cancel" ? "Cancelled" : "Return Requested");
            setCurrentStatus(nextStatus);
            if (typeof window !== "undefined") {
              try {
                const rawKey = `mababa_orders_cache_${order.userId}`;
                const raw = localStorage.getItem(rawKey);
                if (raw) {
                  const list = JSON.parse(raw);
                  if (Array.isArray(list)) {
                    const merged = list.map((item: any) =>
                      String(item.id) === String(order.id)
                        ? { ...item, ...updated, orderStatus: nextStatus }
                        : item
                    );
                    localStorage.setItem(rawKey, JSON.stringify(merged));
                  }
                }
              } catch {
                // ignore cache sync errors
              }
            }
          }}
        />
      )}
    </>
  );
}
