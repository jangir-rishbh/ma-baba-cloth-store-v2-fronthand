"use client";

import AdminSidebar from "@/admin/components/AdminSidebar";
import "@/admin/styles/admin.css";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell h-full min-h-0">
      <AdminSidebar />
      <div className="admin-main ml-[260px] flex h-full min-h-0 flex-col overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
