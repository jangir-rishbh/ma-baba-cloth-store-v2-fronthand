"use client";

import React from "react";
import { Calendar, Hash, Tag, CreditCard, DollarSign } from "lucide-react";
import { formatMoney, formatOrderDate, formatPaymentMethod, isPaymentPaid, normalizeOrderStatus, normalizePaymentStatus } from "@/lib/adminOrders";
import type { AdminOrderDetail } from "@/types/admin/order";

interface Props {
  order: AdminOrderDetail;
}

const OrderSummaryCard: React.FC<Props> = ({ order }) => {
  const orderStatus = normalizeOrderStatus(order.orderStatus);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6 border-b border-slate-50 pb-4">
        <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
          <Tag className="w-5 h-5 text-violet-600" />
          Order Summary
        </h3>
        <span className="text-sm font-bold text-slate-400">#{order.orderNumber}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
            <Hash className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order ID</p>
            <p className="text-sm font-bold text-slate-900">{order.id}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Date</p>
            <p className="text-sm font-bold text-slate-900">{formatOrderDate(order.createdAt)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Status</p>
            <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider mt-0.5 ${
              orderStatus === 'Cancelled' ? 'bg-rose-50 text-rose-600' : 
              orderStatus === 'Delivered' ? 'bg-emerald-50 text-emerald-600' :
              orderStatus === 'Pending' ? 'bg-amber-50 text-amber-600' :
              'bg-violet-50 text-violet-600'
            }`}>
              {orderStatus}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payment Status</p>
            <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider mt-0.5 ${
              isPaymentPaid(order.payment?.status) ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
            }`}>
              {normalizePaymentStatus(order.payment?.status)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payment Method</p>
            <p className="text-sm font-bold text-slate-900">{formatPaymentMethod(order.payment?.method)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Amount</p>
            <p className="text-lg font-black text-violet-600">{formatMoney(order.totalAmount)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummaryCard;
