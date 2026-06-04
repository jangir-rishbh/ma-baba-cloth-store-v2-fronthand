"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronRight, X } from "lucide-react";
import { adminNavItems, adminLogoutItem } from "@/admin/config/navigation";
import { useAdmin } from "@/admin/context/AdminContext";

export default function AdminSidebar() {
  const pathname = usePathname();
  const { isSidebarOpen, closeSidebar } = useAdmin();

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  const SidebarContent = (
    <aside className="admin-sidebar flex h-full w-[260px] flex-col border-r border-white/5">
      <div className="flex items-center justify-between border-b border-white/5 px-5 py-6">
        <div className="flex items-center gap-3">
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
        <button
          onClick={closeSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {adminNavItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="block" onClick={() => {
              if (window.innerWidth < 1024) closeSidebar();
            }}>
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

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">
        {SidebarContent}
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeSidebar}
              className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-50 lg:hidden"
            >
              {SidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
