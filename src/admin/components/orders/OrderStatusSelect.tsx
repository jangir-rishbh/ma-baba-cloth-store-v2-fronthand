"use client";

import { ORDER_STATUSES, type OrderStatus } from "@/types/admin/order";
import { statusLabel } from "@/lib/adminOrders";

type OrderStatusSelectProps = {
  value: string;
  onChange: (status: OrderStatus) => void;
  disabled?: boolean;
  compact?: boolean;
  className?: string;
};

const statusColors: Record<string, string> = {
  Pending: "border-slate-300 bg-slate-50 text-slate-700",
  Placed: "border-indigo-300 bg-indigo-50 text-indigo-800",
  Processing: "border-amber-300 bg-amber-50 text-amber-800",
  Shipped: "border-blue-300 bg-blue-50 text-blue-800",
  Delivered: "border-emerald-300 bg-emerald-50 text-emerald-800",
  Cancelled: "border-rose-300 bg-rose-50 text-rose-800",
  Refunded: "border-violet-300 bg-violet-50 text-violet-800",
};

export default function OrderStatusSelect({
  value,
  onChange,
  disabled = false,
  compact = false,
  className = "",
}: OrderStatusSelectProps) {
  const colorClass = statusColors[value] || statusColors.Pending;

  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as OrderStatus)}
      onClick={(e) => e.stopPropagation()}
      className={`cursor-pointer rounded-lg border font-semibold outline-none transition focus:ring-2 focus:ring-violet-500/30 disabled:cursor-not-allowed disabled:opacity-60 ${colorClass} ${
        compact ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm"
      } ${className}`}
      aria-label="Order status"
    >
      {ORDER_STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
