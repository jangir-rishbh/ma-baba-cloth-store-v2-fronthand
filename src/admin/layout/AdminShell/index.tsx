"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Loader2, Home } from "lucide-react";
import Link from "next/link";
import AdminSidebar from "@/admin/components/AdminSidebar";
import { AdminProvider } from "@/admin/context/AdminContext";
import { getStoredUser } from "@/lib/auth";
import { checkAdminStatus } from "@/lib/api";
import "@/admin/styles/admin/index.css";

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      const user = getStoredUser();
      if (!user) {
        if (active) {
          router.push("/login?redirect=/admin");
        }
        return;
      }

      try {
        const response = await checkAdminStatus(user.id);
        if (active) {
          if (response.success && response.data?.isAdmin) {
            setAuthorized(true);
          } else {
            setErrorMsg("Your account does not have administrative privileges.");
            setAuthorized(false);
            // Auto redirect to home after 3 seconds
            setTimeout(() => {
              if (active) router.push("/");
            }, 3000);
          }
        }
      } catch (err) {
        console.error("Admin validation error:", err);
        if (active) {
          setErrorMsg("An error occurred while verifying your permissions. Please try logging in again.");
          setAuthorized(false);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifyAdmin();

    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white p-6">
        <div className="relative flex items-center justify-center">
          <div className="absolute h-16 w-16 animate-ping rounded-full bg-violet-600/30 opacity-75"></div>
          <Loader2 className="h-12 w-12 animate-spin text-violet-500 relative z-10" />
        </div>
        <p className="mt-6 text-sm font-medium tracking-wide text-slate-400 animate-pulse">
          Verifying administrator credentials...
        </p>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white p-6">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/20 bg-slate-950/40 p-8 text-center backdrop-blur-xl shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 text-rose-500">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h2 className="mt-6 text-2xl font-bold tracking-tight text-white">
            Access Denied
          </h2>
          <p className="mt-4 text-sm text-slate-400 leading-relaxed">
            {errorMsg || "You do not have the required permissions to access this administrative area."}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Redirecting to home page in a few seconds...
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <Link
              href="/"
              className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-violet-500 hover:shadow-lg hover:shadow-violet-600/20 active:scale-95"
            >
              <Home className="h-4 w-4" />
              Go to Home Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminProvider>
      <div className="admin-shell flex h-full min-h-0 overflow-hidden">
        <AdminSidebar />
        <div className="admin-main flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto lg:ml-[260px]">
          {children}
        </div>
      </div>
    </AdminProvider>
  );
}
