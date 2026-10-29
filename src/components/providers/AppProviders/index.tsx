"use client";

import { useEffect, type ReactNode } from "react";
import ToastProvider from "@/components/ui/ToastProvider";
import { CartProvider } from "../CartProvider";
import { WishlistProvider } from "../WishlistProvider";
import { getStoredUser, refreshAuthToken } from "@/lib/auth";

export default function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    // If a user profile is cached in storage, attempt background silent refresh to restore memory token
    if (getStoredUser()) {
      refreshAuthToken().catch((err) => {
        console.warn("Silent session restoration failed:", err);
      });
    }
  }, []);

  return (
    <ToastProvider>
      <WishlistProvider>
        <CartProvider>{children}</CartProvider>
      </WishlistProvider>
    </ToastProvider>
  );
}
