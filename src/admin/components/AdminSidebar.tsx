"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, ChevronRight } from "lucide-react";
import { adminNavItems, adminLogoutItem } from "@/admin/config/navigation";

export default function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <aside className="admin-sidebar fixed inset-y-0 left-0 z-30 flex h-screen w-[260px] flex-col border-r border-white/5">
      <div className="flex items-center gap-3 border-b border-white/5 px-5 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/30">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold tracking-tight text-white">Ma Baba</p>
          <p className="text-[11px] font-medium uppercase tracking-widest text-violet-300/80">
            Admin Panel
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {adminNavItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="block">
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                  active
                    ? "bg-gradient-to-r from-violet-600/90 to-fuchsia-600/70 text-white shadow-lg shadow-violet-900/40"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? "text-white" : "text-slate-500 group-hover:text-violet-300"
                  }`}
                />
                <span className="text-sm font-medium">{item.label}</span>
                {active && (
                  <ChevronRight className="ml-auto h-4 w-4 opacity-70" />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/5 p-3">
        <Link href={adminLogoutItem.href} className="block">
          <motion.div
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            <adminLogoutItem.icon className="h-[18px] w-[18px]" />
            <span className="text-sm font-medium">{adminLogoutItem.label}</span>
          </motion.div>
        </Link>
      </div>
    </aside>
  );
}
