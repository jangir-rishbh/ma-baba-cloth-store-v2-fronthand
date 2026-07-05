"use client";

import React from "react";
import { CreditCard, Calendar, ShieldCheck, DollarSign, Activity } from "lucide-react";
import { formatMoney, formatOrderDate, formatPaymentMethod, isPaymentPaid, normalizePaymentStatus } from "@/lib/adminOrders";
import type { AdminOrderDetail } from "@/types/admin/order";

interface Props {
  payment: AdminOrderDetail["payment"];
  totalAmount: number;
  paymentDate: string;
}

const PaymentDetailsCard: React.FC<Props> = ({ payment, totalAmount, paymentDate }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
      <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-wider border-b border-slate-50 pb-4 flex items-center gap-2">
        <CreditCard size={16} className="text-violet-500" />
        Payment Details
      </h3>
      
      <div className="space-y-5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <CreditCard className="w-4 h-4 text-slate-400" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Method</span>
          </div>
          <span className="text-sm font-bold text-slate-900">{formatPaymentMethod(payment?.method)}</span>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-slate-400" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</span>
          </div>
          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
            isPaymentPaid(payment?.status) ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
          }`}>
            {normalizePaymentStatus(payment?.status)}
          </span>
        </div>

        <div className="pt-4 border-t border-slate-50 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-3.5 h-3.5 text-slate-400" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Transaction ID</p>
            </div>
            <p className="text-[11px] font-mono font-bold text-slate-600 bg-slate-50 px-3 py-2 rounded-lg break-all">
              {payment?.razorpayPaymentId || "N/A"}
            </p>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <DollarSign className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Paid Amount</span>
            </div>
            <span className="text-sm font-black text-slate-900">{formatMoney(totalAmount)}</span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payment Date</span>
            </div>
            <span className="text-sm font-bold text-slate-900">{formatOrderDate(paymentDate)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentDetailsCard;
