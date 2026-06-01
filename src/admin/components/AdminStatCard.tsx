"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AdminStatIconName = "revenue" | "orders" | "products" | "users";

const statIcons: Record<AdminStatIconName, LucideIcon> = {
  revenue: IndianRupee,
  orders: ShoppingBag,
  products: Package,
  users: Users,
};

type AdminStatCardProps = {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down";
  iconName: AdminStatIconName;
  delay?: number;
};

export default function AdminStatCard({
  label,
  value,
  change,
  trend,
  iconName,
  delay = 0,
}: AdminStatCardProps) {
  const Icon = statIcons[iconName];
  const isUp = trend === "up";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="admin-stat-card group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 transition group-hover:scale-110" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
          <div
            className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
              isUp
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {isUp ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {change}
          </div>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
