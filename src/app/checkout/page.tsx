"use client";

import React from "react";
import CheckoutContent from "@/components/checkout/CheckoutContent";
import CheckoutSkeleton from "@/components/checkout/CheckoutSkeleton";

export default function CheckoutPage() {
  return (
    <React.Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutContent />
    </React.Suspense>
  );
}
