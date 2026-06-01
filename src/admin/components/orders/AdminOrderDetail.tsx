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
  MessageSquare,
  Loader2,
} from "lucide-react";
import AdminTopBar from "@/admin/components/AdminTopBar";
import StatusBadge from "@/admin/components/StatusBadge";
import OrderStatusSelect from "@/admin/components/orders/OrderStatusSelect";
import {
  addAdminOrderNote,
  fetchAdminOrder,
  formatMoney,
  formatOrderDate,
  updateAdminOrderStatus,
} from "@/lib/adminOrders";
import type { AdminOrderDetail, OrderStatus } from "@/types/admin/order";

type Props = {
  orderId: string;
};

export default function AdminOrderDetailView({ orderId }: Props) {
  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);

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

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !noteText.trim()) return;
    setNoteSaving(true);
    try {
      const updated = await addAdminOrderNote(order.id, noteText.trim());
      setOrder(updated);
      setNoteText("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add note");
    } finally {
      setNoteSaving(false);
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

  const addr = order.shippingAddress;

  return (
    <>
      <AdminTopBar
        title={order.orderNumber}
        subtitle={`Placed ${formatOrderDate(order.createdAt)}`}
      />

      <div className="admin-page-content space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-violet-700"
          >
            <ArrowLeft className="h-4 w-4" />
            All orders
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Order status
            </span>
            <OrderStatusSelect
              value={order.orderStatus}
              disabled={statusUpdating}
              onChange={handleStatusChange}
            />
            {statusUpdating && <Loader2 className="h-4 w-4 animate-spin text-violet-600" />}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
                <Package className="h-4 w-4 text-violet-600" />
                Ordered products
              </h2>
              <ul className="divide-y divide-slate-100">
                {order.products.map((item, idx) => (
                  <li key={`${item.productId}-${idx}`} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-slate-400">
                          No img
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">Product ID: {item.productId}</p>
                      {(item.selectedColor || item.selectedSize) && (
                        <p className="mt-1 text-sm text-slate-600">
                          {item.selectedColor && (
                            <span>
                              <span className="font-medium">Color:</span> {item.selectedColor}
                            </span>
                          )}
                          {item.selectedColor && item.selectedSize && " · "}
                          {item.selectedSize && (
                            <span>
                              <span className="font-medium">Size:</span> {item.selectedSize}
                            </span>
                          )}
                        </p>
                      )}
                      {item.variantAttributes && (
                        <p className="mt-0.5 text-xs text-violet-600">
                          {Object.entries(item.variantAttributes)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(" · ")}
                        </p>
                      )}
                      <p className="mt-1 text-sm text-slate-600">
                        Qty: {item.quantity} × {formatMoney(item.price)} ={" "}
                        <span className="font-bold">{formatMoney(item.lineTotal)}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold">{formatMoney(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-base font-black text-slate-900">
                  <span>Total</span>
                  <span>{formatMoney(order.totalAmount)}</span>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
                <Clock className="h-4 w-4 text-violet-600" />
                Order timeline
              </h2>
              {order.timeline.length === 0 ? (
                <p className="text-sm text-slate-500">No timeline events yet.</p>
              ) : (
                <ol className="relative space-y-4 border-l-2 border-violet-100 pl-6">
                  {order.timeline.map((entry) => (
                    <li key={entry.id} className="relative">
                      <span className="absolute -left-[1.55rem] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-violet-500 ring-2 ring-violet-100" />
                      <p className="text-sm font-semibold text-slate-900">{entry.message}</p>
                      <p className="text-xs text-slate-500">{formatOrderDate(entry.createdAt)}</p>
                      {entry.status && (
                        <span className="mt-1 inline-block">
                          <StatusBadge status={entry.status} />
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
                <User className="h-4 w-4 text-violet-600" />
                Customer
              </h2>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-slate-500">Name</dt>
                  <dd className="font-semibold text-slate-900">{order.customer.name}</dd>
                </div>
                {order.customer.email && (
                  <div>
                    <dt className="text-slate-500">Email</dt>
                    <dd className="text-slate-800">{order.customer.email}</dd>
                  </div>
                )}
                {order.customer.phone && (
                  <div>
                    <dt className="text-slate-500">Phone</dt>
                    <dd className="text-slate-800">{order.customer.phone}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
                <MapPin className="h-4 w-4 text-violet-600" />
                Shipping address
              </h2>
              <address className="not-italic text-sm leading-relaxed text-slate-700">
                <p className="font-semibold text-slate-900">{addr.fullName}</p>
                <p>{addr.address}</p>
                <p>
                  {addr.city}, {addr.state} {addr.pincode}
                </p>
                {addr.phone && <p className="mt-2">Phone: {addr.phone}</p>}
              </address>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
                <CreditCard className="h-4 w-4 text-violet-600" />
                Payment
              </h2>
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Method</dt>
                  <dd className="font-semibold uppercase">{order.payment.method}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">Status</dt>
                  <dd>
                    <StatusBadge status={order.payment.status} />
                  </dd>
                </div>
                {order.payment.razorpayPaymentId && (
                  <div>
                    <dt className="text-slate-500">Payment ID</dt>
                    <dd className="mt-0.5 break-all font-mono text-xs">{order.payment.razorpayPaymentId}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-900">
                <MessageSquare className="h-4 w-4 text-violet-600" />
                Order notes
              </h2>

              <form onSubmit={handleAddNote} className="mb-4 space-y-2">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add a private note for this order…"
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
                />
                <button
                  type="submit"
                  disabled={noteSaving || !noteText.trim()}
                  className="w-full rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                >
                  {noteSaving ? "Saving…" : "Add note"}
                </button>
              </form>

              {order.notes.length === 0 ? (
                <p className="text-sm text-slate-500">No notes yet.</p>
              ) : (
                <ul className="max-h-64 space-y-3 overflow-y-auto">
                  {order.notes.map((note) => (
                    <li
                      key={note.id}
                      className="rounded-xl border border-amber-100 bg-amber-50/50 px-3 py-2 text-sm"
                    >
                      <p className="text-slate-800">{note.content}</p>
                      <p className="mt-1 text-xs text-slate-500">{formatOrderDate(note.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
