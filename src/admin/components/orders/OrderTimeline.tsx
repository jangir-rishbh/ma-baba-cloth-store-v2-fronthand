"use client";

import React from "react";
import { Clock, Package, Box, Truck, MapPin, CheckCircle2 } from "lucide-react";

const statusSteps = [
  { label: "Pending", icon: Clock },
  { label: "Placed", icon: Package },
  { label: "Processing", icon: Box },
  { label: "Shipped", icon: Truck },
  { label: "Out for Delivery", icon: MapPin },
  { label: "Delivered", icon: CheckCircle2 },
];

interface Props {
  currentStatus: string;
}

const OrderTimeline: React.FC<Props> = ({ currentStatus }) => {
  const currentStepIndex = statusSteps.findIndex(
    (s) => s.label.toLowerCase() === currentStatus.toLowerCase()
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm overflow-hidden">
      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-8 text-center">
        Order Tracking Timeline
      </h3>
      
      <div className="relative flex justify-between items-start">
        {/* Progress Line */}
        <div className="absolute top-[1.35rem] left-0 w-full h-0.5 bg-slate-100 -z-0" />
        <div
          className="absolute top-[1.35rem] left-0 h-0.5 bg-violet-500 transition-all duration-700 -z-0"
          style={{
            width: `${Math.max(
              0,
              (currentStepIndex / (statusSteps.length - 1)) * 100
            )}%`,
          }}
        />

        {statusSteps.map((step, idx) => {
          const Icon = step.icon;
          const isActive = idx <= currentStepIndex;
          const isCurrent = idx === currentStepIndex;

          return (
            <div key={step.label} className="relative z-10 flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${
                  isActive
                    ? "bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-200"
                    : "bg-white border-slate-100 text-slate-300"
                } ${isCurrent ? "scale-110 ring-4 ring-violet-50" : ""}`}
              >
                <Icon size={18} />
              </div>
              <p
                className={`mt-4 text-[9px] font-black uppercase tracking-wider text-center ${
                  isActive ? "text-slate-900" : "text-slate-400"
                }`}
              >
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTimeline;
