"use client";

import AdminSidebar from "@/admin/components/AdminSidebar";
import { AdminProvider } from "@/admin/context/AdminContext";
import "@/admin/styles/admin.css";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminProvider>
      <div className="admin-shell flex h-full min-h-0 overflow-hidden">
        <AdminSidebar />
        <div className="admin-main flex min-w-0 flex-1 flex-col overflow-y-auto lg:ml-[260px]">
          {children}
        </div>
      </div>
    </AdminProvider>
  );
}
