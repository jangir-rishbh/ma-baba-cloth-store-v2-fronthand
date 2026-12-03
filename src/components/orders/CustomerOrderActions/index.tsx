"use client";

import React, { useState } from "react";
import { X, AlertTriangle, RotateCcw, Loader2, CheckCircle2 } from "lucide-react";
import { cancelOrder, requestReturn } from "@/lib/orders";
import type { Order } from "@/types/order";

interface Props {
  orderId: string | number;
  orderNumber?: string;
  type: "cancel" | "return";
  onClose: () => void;
  onSuccess: (updatedOrder: Order) => void;
}

const CANCEL_REASONS = [
  "Ordered by mistake",
  "Found better price elsewhere",
  "Incorrect delivery address",
  "Item will arrive too late",
  "Payment or billing issue",
  "Other reason",
];

const RETURN_REASONS = [
  "Size does not fit",
  "Product is damaged / defective",
  "Item different from photos or description",
  "Quality not as expected",
  "Received wrong product or color",
  "Other reason",
];

export default function CustomerOrderActionsModal({
  orderId,
  orderNumber,
  type,
  onClose,
  onSuccess,
}: Props) {
  const isCancel = type === "cancel";
  const [selectedReason, setSelectedReason] = useState(
    isCancel ? CANCEL_REASONS[0] : RETURN_REASONS[0]
  );
  const [customComment, setCustomComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const extraNote = customComment.trim();
    const finalReason =
      selectedReason === "Other reason"
        ? extraNote || selectedReason
        : extraNote
          ? `${selectedReason} — ${extraNote}`
          : selectedReason;

    setBusy(true);
    setError(null);
    try {
      if (isCancel) {
        const updated = await cancelOrder(orderId, finalReason);
        onSuccess(updated);
      } else {
        const updated = await requestReturn(orderId, finalReason);
        onSuccess(updated);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process request");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                isCancel ? "bg-rose-50 text-rose-600" : "bg-orange-50 text-orange-600"
              }`}
            >
              {isCancel ? <AlertTriangle size={20} /> : <RotateCcw size={20} />}
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-base">
                {isCancel ? "Cancel Order" : "Request Return / Exchange"}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Order #{orderNumber || String(orderId).toUpperCase()}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
              {isCancel ? "Why do you want to cancel?" : "Reason for return or exchange"}
            </label>
            <div className="space-y-2">
              {(isCancel ? CANCEL_REASONS : RETURN_REASONS).map((reason) => (
                <label
                  key={reason}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-medium cursor-pointer transition ${
                    selectedReason === reason
                      ? "border-slate-900 bg-slate-50/80 text-slate-900 font-bold"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="text-slate-900 focus:ring-slate-900"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Additional Details (Optional)
            </label>
            <textarea
              rows={2}
              value={customComment}
              onChange={(e) => setCustomComment(e.target.value)}
              placeholder="Tell us more about the issue..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-slate-900 resize-none font-medium"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={busy}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black text-white transition shadow-md disabled:opacity-50 ${
                isCancel
                  ? "bg-rose-600 hover:bg-rose-700 shadow-rose-200"
                  : "bg-slate-900 hover:bg-black shadow-slate-200"
              }`}
            >
              {busy && <Loader2 size={14} className="animate-spin" />}
              {isCancel ? "Confirm Cancellation" : "Submit Return Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

