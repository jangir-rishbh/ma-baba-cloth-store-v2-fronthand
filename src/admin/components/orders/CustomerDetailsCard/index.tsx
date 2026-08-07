"use client";

import React from "react";
import { User, Mail, Phone } from "lucide-react";
import type { AdminOrderDetail } from "@/types/admin/order";

interface Props {
  customer: AdminOrderDetail["customer"];
}

const CustomerDetailsCard: React.FC<Props> = ({ customer }) => {
  if (!customer) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-sm font-black text-slate-900 mb-4 uppercase tracking-wider border-b border-slate-50 pb-4 flex items-center gap-2">
          <User size={16} className="text-violet-500" />
          Customer Details
        </h3>
        <p className="text-sm text-slate-400 font-medium">No customer information available.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
      <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-wider border-b border-slate-50 pb-4 flex items-center gap-2">
        <User size={16} className="text-violet-500" />
        Customer Details
      </h3>
      <div className="space-y-6">
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Customer Name</p>
          <p className="text-sm font-bold text-slate-900">{customer.name || "N/A"}</p>
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Email Address</p>
          <div className="flex items-center gap-2">
            <Mail size={14} className="text-slate-400" />
            <p className="text-sm font-medium text-slate-700 break-all">{customer.email || "N/A"}</p>
          </div>
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Phone Number</p>
          <div className="flex items-center gap-2">
            <Phone size={14} className="text-slate-400" />
            <p className="text-sm font-medium text-slate-700">{customer.phone || "N/A"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailsCard;
