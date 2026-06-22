"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { 
  ChevronLeft, 
  Package, 
  Truck, 
  Calendar, 
  CheckCircle2,
  Clock,
  Box,
  MapPin,
  Loader2
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

async function fetchOrderDetails(id: string) {
  const url = `${API_BASE}/api/orders/${id}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch order details");
  return res.json();
}

const trackingSteps = [
  { label: "Order Placed", status: "Placed", icon: Clock },
  { label: "Processing", status: "Processing", icon: Box },
  { label: "Packed", status: "Packed", icon: Package },
  { label: "Shipped", status: "Shipped", icon: Truck },
  { label: "Out For Delivery", status: "Out For Delivery", icon: MapPin },
  { label: "Delivered", status: "Delivered", icon: CheckCircle2 },
];

export default function TrackOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrderDetails(id)
      .then((res) => setOrder(res.data))
      .catch((err) => showToast(err.message, "error"))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-slate-900" />
      </div>
    );
  }

  if (!order) return null;

  const currentStatus = order.orderStatus || "Placed";
  
  // Find current step index
  let currentStepIndex = trackingSteps.findIndex(
    step => step.status.toLowerCase() === currentStatus.toLowerCase()
  );

  // Fallback/Special handling for "Pending" or other statuses
  if (currentStepIndex === -1) {
    if (currentStatus.toLowerCase() === "pending") currentStepIndex = 0;
    else currentStepIndex = 0; // Default to first step
  }

  const getExpectedDelivery = (iso: string) => {
    if (!iso) return "N/A";
    const date = new Date(iso);
    date.setDate(date.getDate() + 5); 
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans">
      <div className="max-w-3xl mx-auto px-4 pt-8 sm:pt-12">
        {/* Navigation */}
        <Link href="/orders" className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors mb-8 group">
          <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to My Orders
        </Link>

        {/* Header Section */}
        <div className="mb-10">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight text-center">Track Order</h1>
          <p className="text-slate-500 mt-2 font-medium text-center">
            Tracking details for Order <span className="text-slate-900 font-bold">#{order.id.toString().toUpperCase()}</span>
          </p>
        </div>

        {/* Current Status Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-8 text-center">
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Current Status</p>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{currentStatus}</h2>
          
          {currentStatus.toLowerCase() !== "delivered" && currentStatus.toLowerCase() !== "cancelled" && (
            <div className="mt-4 flex items-center justify-center gap-2 text-slate-500">
              <Calendar className="h-4 w-4" />
              <p className="text-sm font-bold">
                Expected Delivery: <span className="text-slate-900 font-black">{getExpectedDelivery(order.createdAt)}</span>
              </p>
            </div>
          )}
        </div>

        {/* Tracking Timeline */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 sm:p-10 relative overflow-hidden">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-10 text-center">Tracking Timeline</h3>
          
          <div className="relative space-y-12">
            {/* Vertical Line */}
            <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-slate-100 -z-0" />
            
            {trackingSteps.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              
              return (
                <div key={step.label} className="relative z-10 flex items-start gap-6">
                  {/* Circle Icon */}
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${
                    isCompleted 
                      ? "bg-slate-900 border-slate-900 text-white shadow-lg shadow-slate-200" 
                      : "bg-white border-slate-100 text-slate-300"
                  } ${isCurrent ? "scale-110 ring-4 ring-slate-100" : ""}`}>
                    {isCompleted ? <CheckCircle2 size={18} /> : <Icon size={18} />}
                  </div>
                  
                  {/* Step Label */}
                  <div className="py-2">
                    <p className={`text-sm font-bold uppercase tracking-wide ${isCompleted ? "text-slate-900" : "text-slate-300"}`}>
                      {step.label}
                    </p>
                    {isCurrent && (
                      <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-black text-emerald-600 uppercase mt-1">
                        Currently Here
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Support Link */}
        <div className="mt-10 text-center">
          <p className="text-xs text-slate-400 font-medium">
            Need help with your shipment? <Link href="/support" className="text-slate-900 font-bold hover:underline">Contact Support</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
