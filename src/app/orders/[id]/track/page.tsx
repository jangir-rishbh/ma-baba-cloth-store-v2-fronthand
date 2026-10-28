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
  Loader2,
  XCircle,
  RotateCcw,
  ExternalLink,
  type LucideIcon,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { fetchOrderDetails } from "@/lib/orders";
import type { Order } from "@/types/order";

type TrackingStep = {
  label: string;
  status: string;
  icon: LucideIcon;
  aliases?: string[];
};

const MAIN_TRACKING_STEPS: TrackingStep[] = [
  { label: "Pending", status: "Pending", icon: Clock },
  { label: "Placed", status: "Placed", icon: Package },
  { label: "Shipped", status: "Shipped", icon: Truck },
  {
    label: "Out for Delivery",
    status: "Out for Delivery",
    icon: MapPin,
    aliases: ["Out For Delivery"],
  },
  { label: "Delivered", status: "Delivered", icon: CheckCircle2 },
];

const TERMINAL_TRACKING_STEPS: TrackingStep[] = [
  { label: "Cancelled", status: "Cancelled", icon: XCircle },
  { label: "Refunded", status: "Refunded", icon: RotateCcw },
  { label: "Return Requested", status: "Return Requested", icon: RotateCcw },
];

function matchesStep(step: TrackingStep, status: string) {
  const normalized = status.trim().toLowerCase();
  if (step.status.toLowerCase() === normalized) return true;
  return step.aliases?.some((alias) => alias.toLowerCase() === normalized) ?? false;
}

function findMainStepIndex(status: string) {
  return MAIN_TRACKING_STEPS.findIndex((step) => matchesStep(step, status));
}

function getDisplayStatus(status: string) {
  const mainStep = MAIN_TRACKING_STEPS.find((step) => matchesStep(step, status));
  if (mainStep) return mainStep.label;

  const terminalStep = TERMINAL_TRACKING_STEPS.find((step) => matchesStep(step, status));
  if (terminalStep) return terminalStep.label;

  return status;
}

function buildTrackingSteps(status: string) {
  const normalized = status.trim().toLowerCase();
  const isCancelled = normalized === "cancelled";
  const isRefunded = normalized === "refunded";
  const isReturnRequested = normalized === "return requested" || normalized === "return_requested";
  const mainIndex = findMainStepIndex(status);
  const isDelivered = mainIndex === MAIN_TRACKING_STEPS.length - 1;

  const steps: Array<TrackingStep & { isCompleted: boolean; isCurrent: boolean }> =
    MAIN_TRACKING_STEPS.map((step, idx) => ({
      ...step,
      isCompleted: isRefunded
        ? true
        : isCancelled
          ? idx === 0
          : isReturnRequested
            ? true
            : mainIndex >= 0 && (idx < mainIndex || (idx === mainIndex && isDelivered)),
      isCurrent:
        !isCancelled &&
        !isRefunded &&
        !isReturnRequested &&
        mainIndex >= 0 &&
        idx === mainIndex &&
        !isDelivered,
    }));

  if (isCancelled) {
    steps.push({
      ...TERMINAL_TRACKING_STEPS[0],
      isCompleted: true,
      isCurrent: true,
    });
  } else if (isRefunded) {
    steps.push({
      ...TERMINAL_TRACKING_STEPS[1],
      isCompleted: true,
      isCurrent: true,
    });
  } else if (isReturnRequested) {
    steps.push({
      ...TERMINAL_TRACKING_STEPS[2],
      isCompleted: true,
      isCurrent: true,
    });
  }

  return steps;
}

function isSegmentHighlighted(
  steps: Array<{ isCompleted: boolean; isCurrent: boolean }>,
  index: number
) {
  const next = steps[index + 1];
  if (!next) return false;
  return next.isCompleted || next.isCurrent;
}

function getSegmentColor(label: string) {
  if (label === "Cancelled") return "bg-rose-500";
  if (label === "Refunded") return "bg-purple-500";
  if (label === "Return Requested") return "bg-amber-500";
  return "bg-slate-900";
}

export default function TrackOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrderDetails(id)
      .then((data) => setOrder(data))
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

  const currentStatus = order.orderStatus || "Pending";
  const displayStatus = getDisplayStatus(currentStatus);
  const trackingSteps = buildTrackingSteps(currentStatus);
  const isTerminalStatus = ["cancelled", "refunded", "return requested", "return_requested"].includes(
    currentStatus.trim().toLowerCase()
  );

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
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors mb-8 group"
        >
          <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to My Orders
        </Link>

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Track Order
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            Live delivery journey for Order{" "}
            <span className="text-slate-900 font-bold">
              #{String(order.id).toUpperCase()}
            </span>
          </p>
        </div>

        {/* Status Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 mb-6 text-center">
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">
            Current Status
          </p>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
            {displayStatus}
          </h2>

          {!isTerminalStatus && displayStatus.toLowerCase() !== "delivered" && (
            <div className="mt-3 flex items-center justify-center gap-2 text-slate-500">
              <Calendar className="h-4 w-4" />
              <p className="text-sm font-bold">
                Expected Delivery:{" "}
                <span className="text-slate-900 font-black">
                  {getExpectedDelivery(order.createdAt)}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Courier & AWB Details Banner */}
        {order.shipment?.trackingNumber && (
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl border border-orange-200 p-5 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
                <Truck size={20} />
              </div>
              <div>
                <p className="text-xs font-black text-orange-950 uppercase tracking-wide">
                  Courier: {order.shipment.carrier || "Standard Dispatch"}
                </p>
                <p className="text-xs text-orange-800 font-mono mt-0.5">
                  AWB Number: <span className="font-bold">{order.shipment.trackingNumber}</span>
                </p>
              </div>
            </div>

            {order.shipment.trackingUrl && (
              <a
                href={order.shipment.trackingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-orange-700 border border-orange-200 hover:bg-orange-50 rounded-xl text-xs font-bold transition shadow-2xs"
              >
                Track on Courier Site
                <ExternalLink size={13} />
              </a>
            )}
          </div>
        )}

        {/* Step-by-Step Timeline */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-8 sm:p-10 relative overflow-hidden">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-10 text-center">
            Tracking Milestones
          </h3>

          <div className="relative">
            {trackingSteps.map((step, idx) => {
              const Icon = step.icon;
              const isTerminal = ["Cancelled", "Refunded", "Return Requested"].includes(step.label);
              const completedClass = isTerminal
                ? step.label === "Cancelled"
                  ? "bg-rose-600 border-rose-600 text-white shadow-md shadow-rose-200"
                  : step.label === "Refunded"
                    ? "bg-purple-600 border-purple-600 text-white shadow-md shadow-purple-200"
                    : "bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-200"
                : "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-200";
              const segmentHighlighted = isSegmentHighlighted(trackingSteps, idx);
              const nextStep = trackingSteps[idx + 1];

              return (
                <div key={step.label} className="relative flex items-start gap-6">
                  <div className="flex w-10 shrink-0 flex-col items-center">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-500 ${
                        step.isCompleted || step.isCurrent
                          ? completedClass
                          : "border-slate-100 bg-white text-slate-300"
                      } ${step.isCurrent ? "scale-110 ring-4 ring-slate-100" : ""}`}
                    >
                      {step.isCompleted && !step.isCurrent ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <Icon size={18} />
                      )}
                    </div>

                    {idx < trackingSteps.length - 1 && (
                      <div className="relative my-1 h-12 w-0.5">
                        <div className="absolute inset-0 rounded-full bg-slate-100" />
                        {segmentHighlighted && (
                          <div
                            className={`absolute inset-0 rounded-full transition-all duration-500 ${getSegmentColor(
                              nextStep.label
                            )}`}
                          />
                        )}
                      </div>
                    )}
                  </div>

                  <div className="min-h-[4.5rem] py-2">
                    <p
                      className={`text-sm font-bold uppercase tracking-wide ${
                        step.isCompleted || step.isCurrent
                          ? "text-slate-900"
                          : "text-slate-300"
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.isCurrent && (
                      <span
                        className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase ${
                          isTerminal
                            ? step.label === "Cancelled"
                              ? "bg-rose-50 text-rose-600"
                              : "bg-purple-50 text-purple-600"
                            : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        Currently Here
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Support */}
        <div className="mt-8 text-center">
          <p className="text-xs text-slate-400 font-medium">
            Need help with your delivery?{" "}
            <Link href="/support" className="text-slate-900 font-bold hover:underline">
              Contact Support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
