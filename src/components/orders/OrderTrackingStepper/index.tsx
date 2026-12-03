"use client";

import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  XCircle,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import type { Order } from "@/types/order";

export type TrackingStep = {
  label: string;
  status: string;
  icon: LucideIcon;
  aliases?: string[];
};

export const MAIN_TRACKING_STEPS: TrackingStep[] = [
  { label: "Placed", status: "Placed", icon: Package, aliases: ["Pending"] },
  { label: "Confirmed", status: "Confirmed", icon: Clock, aliases: ["Packed", "Processing"] },
  { label: "Shipped", status: "Shipped", icon: Truck, aliases: ["Dispatched"] },
  {
    label: "Out for Delivery",
    status: "Out for Delivery",
    icon: MapPin,
    aliases: ["Out For Delivery", "out_for_delivery"],
  },
  { label: "Delivered", status: "Delivered", icon: CheckCircle2 },
];

export const TERMINAL_TRACKING_STEPS: TrackingStep[] = [
  { label: "Cancelled", status: "Cancelled", icon: XCircle },
  { label: "Refunded", status: "Refunded", icon: RotateCcw },
  { label: "Return Requested", status: "Return Requested", icon: RotateCcw },
];

function normalizeStepToken(status: string) {
  return String(status || "")
    .trim()
    .toLowerCase()
    .replace(/_/g, " ");
}

export function matchesStep(step: TrackingStep, status: string) {
  const normalized = normalizeStepToken(status);
  if (normalizeStepToken(step.status) === normalized) return true;
  return step.aliases?.some((alias) => normalizeStepToken(alias) === normalized) ?? false;
}

export function findMainStepIndex(status: string) {
  return MAIN_TRACKING_STEPS.findIndex((step) => matchesStep(step, status));
}

export function getDisplayStatus(status: string) {
  const mainStep = MAIN_TRACKING_STEPS.find((step) => matchesStep(step, status));
  if (mainStep) return mainStep.label;

  const terminalStep = TERMINAL_TRACKING_STEPS.find((step) => matchesStep(step, status));
  if (terminalStep) return terminalStep.label;

  return status;
}

export function getHeadlineStatus(status: string) {
  const norm = normalizeStepToken(status);
  if (norm === "placed") return "Order Placed";
  if (norm === "confirmed" || norm === "packed" || norm === "processing")
    return "Order Confirmed by Store";
  if (norm === "pending") return "Order Pending Confirmation";
  if (norm === "shipped" || norm === "dispatched") return "Shipped & In Transit";
  if (norm === "out for delivery") return "Out for Delivery Today";
  if (norm === "delivered") return "Delivered Successfully";
  if (norm === "cancelled") return "Order Cancelled";
  if (norm === "refunded") return "Refund Completed";
  if (norm.includes("return")) return "Return Requested";
  return status;
}

export function buildTrackingSteps(status: string, timeline?: Order["timeline"]) {
  const normalized = normalizeStepToken(status);
  const isCancelled = normalized === "cancelled";
  const isRefunded = normalized === "refunded";
  const isReturnRequested = normalized === "return requested";
  const mainIndex = findMainStepIndex(status);
  const isDelivered = mainIndex === MAIN_TRACKING_STEPS.length - 1;

  // Determine highest pre-terminal milestone actually reached from timeline history
  const timelineStatuses = new Set(
    (timeline || [])
      .map((ev) => normalizeStepToken(ev?.status || ""))
      .filter(Boolean)
  );
  let timelineHighestMainIdx = 0;
  MAIN_TRACKING_STEPS.forEach((step, idx) => {
    const stepNames = [step.status, ...(step.aliases || [])].map(normalizeStepToken);
    if (stepNames.some((n) => timelineStatuses.has(n))) {
      timelineHighestMainIdx = Math.max(timelineHighestMainIdx, idx);
    }
  });
  if (isReturnRequested && timelineStatuses.size === 0) {
    timelineHighestMainIdx = MAIN_TRACKING_STEPS.length - 1;
  }

  const steps: Array<TrackingStep & { isCompleted: boolean; isCurrent: boolean }> =
    MAIN_TRACKING_STEPS.map((step, idx) => ({
      ...step,
      isCompleted:
        isCancelled || isRefunded || isReturnRequested
          ? idx <= timelineHighestMainIdx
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

function getStepClasses(step: { label: string }) {
  const isTerminal = ["Cancelled", "Refunded", "Return Requested"].includes(step.label);
  const completedClass = isTerminal
    ? step.label === "Cancelled"
      ? "bg-rose-600 border-rose-600 text-white shadow-xs"
      : step.label === "Refunded"
        ? "bg-purple-600 border-purple-600 text-white shadow-xs"
        : "bg-amber-500 border-amber-500 text-white shadow-xs"
    : "bg-slate-900 border-slate-900 text-white shadow-xs";

  const currentPillClass = isTerminal
    ? step.label === "Cancelled"
      ? "bg-rose-50 text-rose-600"
      : step.label === "Refunded"
        ? "bg-purple-50 text-purple-600"
        : "bg-amber-50 text-amber-700"
    : "bg-emerald-50 text-emerald-700";

  return { completedClass, currentPillClass };
}

export default function OrderTrackingStepper({
  status,
  timeline,
  compact = false,
}: {
  status: string;
  timeline?: Order["timeline"];
  compact?: boolean;
}) {
  const trackingSteps = buildTrackingSteps(status, timeline);

  return (
    <div>
      {/* Horizontal View */}
      <div
        className={`${
          compact ? "hidden sm:flex px-1" : "hidden md:flex px-2"
        } items-start justify-between relative`}
      >
        {trackingSteps.map((step, idx) => {
          const Icon = step.icon;
          const { completedClass, currentPillClass } = getStepClasses(step);
          const segmentHighlighted = isSegmentHighlighted(trackingSteps, idx);
          const nextStep = trackingSteps[idx + 1];

          return (
            <div
              key={step.label}
              className="flex-1 flex flex-col items-center text-center relative group"
            >
              {/* Connecting Bar */}
              {idx < trackingSteps.length - 1 && (
                <div
                  className={`absolute ${
                    compact ? "top-3.5" : "top-4"
                  } left-1/2 w-full h-0.5 -translate-y-1/2 z-0`}
                  style={{
                    paddingLeft: compact ? "1rem" : "1.25rem",
                    paddingRight: compact ? "1rem" : "1.25rem",
                  }}
                >
                  <div
                    className={`w-full h-0.5 rounded-full transition-all duration-500 ${
                      segmentHighlighted ? getSegmentColor(nextStep?.label || "") : "bg-slate-200"
                    }`}
                  />
                </div>
              )}

              {/* Step Icon */}
              <div
                className={`relative z-10 flex ${
                  compact ? "h-7 w-7" : "h-8 w-8"
                } items-center justify-center rounded-full border-2 transition-all duration-300 ${
                  step.isCompleted || step.isCurrent
                    ? completedClass
                    : "border-slate-200 bg-white text-slate-300"
                } ${
                  step.isCurrent
                    ? compact
                      ? "scale-105 ring-3 ring-slate-100"
                      : "scale-110 ring-4 ring-slate-100"
                    : ""
                }`}
              >
                {step.isCompleted && !step.isCurrent ? (
                  <CheckCircle2 size={compact ? 13 : 15} />
                ) : (
                  <Icon size={compact ? 13 : 15} />
                )}
              </div>

              {/* Step Label */}
              <div className={compact ? "mt-1.5" : "mt-2.5"}>
                <p
                  className={`${
                    compact ? "text-[10px]" : "text-[11px]"
                  } font-bold uppercase tracking-wide whitespace-nowrap ${
                    step.isCompleted || step.isCurrent ? "text-slate-900" : "text-slate-400"
                  }`}
                >
                  {step.label}
                </p>
                {step.isCurrent && (
                  <span
                    className={`mt-0.5 inline-flex items-center rounded-full px-2 py-0.5 text-[8px] font-bold uppercase ${currentPillClass}`}
                  >
                    Current
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Vertical View */}
      <div className={`${compact ? "sm:hidden" : "md:hidden"} space-y-1.5 pl-1`}>
        {trackingSteps.map((step, idx) => {
          const Icon = step.icon;
          const { completedClass, currentPillClass } = getStepClasses(step);
          const segmentHighlighted = isSegmentHighlighted(trackingSteps, idx);
          const nextStep = trackingSteps[idx + 1];

          return (
            <div key={step.label} className="relative flex items-start gap-3">
              <div className="flex w-7 shrink-0 flex-col items-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all ${
                    step.isCompleted || step.isCurrent
                      ? completedClass
                      : "border-slate-200 bg-white text-slate-300"
                  } ${step.isCurrent ? "scale-105 ring-4 ring-slate-100" : ""}`}
                >
                  {step.isCompleted && !step.isCurrent ? (
                    <CheckCircle2 size={13} />
                  ) : (
                    <Icon size={13} />
                  )}
                </div>

                {idx < trackingSteps.length - 1 && (
                  <div className={`relative my-1 ${compact ? "h-4" : "h-6"} w-0.5`}>
                    <div className="absolute inset-0 rounded-full bg-slate-200" />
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

              <div className={compact ? "min-h-[1.75rem] py-0.5" : "min-h-[2.2rem] py-0.5"}>
                <p
                  className={`text-xs font-bold uppercase tracking-wide ${
                    step.isCompleted || step.isCurrent ? "text-slate-900" : "text-slate-400"
                  }`}
                >
                  {step.label}
                </p>
                {step.isCurrent && (
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[8px] font-bold uppercase mt-0.5 ${currentPillClass}`}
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
  );
}
