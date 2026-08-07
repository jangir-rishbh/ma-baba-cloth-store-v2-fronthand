"use client";

import { Bell, Search, Menu } from "lucide-react";
import { useAdmin } from "@/admin/context/AdminContext";

type AdminTopBarProps = {
  title: string;
  subtitle?: string;
};

export default function AdminTopBar({ title, subtitle }: AdminTopBarProps) {
  const { toggleSidebar } = useAdmin();

  return (
    <header className="admin-topbar sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/70 px-4 py-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-violet-200 hover:text-violet-600 lg:hidden"
          aria-label="Toggle Sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">{title}</h1>
          {subtitle && (
            <p className="hidden mt-0.5 text-sm text-slate-500 sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 md:flex">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search..."
            className="w-40 bg-transparent text-sm outline-none placeholder:text-slate-400 md:w-52"
          />
        </div>

        <button
          type="button"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-violet-200 hover:text-violet-600"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-fuchsia-500 ring-2 ring-white" />
        </button>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white">
            A
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-slate-900">Admin</p>
            <p className="text-[10px] text-slate-500">Store Manager</p>
          </div>
        </div>
      </div>
    </header>
  );
}
