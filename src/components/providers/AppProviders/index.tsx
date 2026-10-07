"use client";

import type { ReactNode } from "react";
import ToastProvider from "@/components/ui/ToastProvider";
import { CartProvider } from "../CartProvider";
import { WishlistProvider } from "../WishlistProvider";

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <WishlistProvider>
        <CartProvider>{children}</CartProvider>
      </WishlistProvider>
    </ToastProvider>
  );
}
