"use client";

import React from "react";
import { MapPin, Building, Globe, Navigation } from "lucide-react";
import type { AdminOrderDetail } from "@/types/admin/order";

interface Props {
  address: AdminOrderDetail["shippingAddress"];
}

const ShippingAddressCard: React.FC<Props> = ({ address }) => {
  if (!address) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="text-sm font-black text-slate-900 mb-4 uppercase tracking-wider border-b border-slate-50 pb-4 flex items-center gap-2">
          <MapPin size={16} className="text-violet-500" />
          Shipping Address
        </h3>
        <p className="text-sm text-slate-400 font-medium">No address information available.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
      <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-wider border-b border-slate-50 pb-4 flex items-center gap-2">
        <MapPin size={16} className="text-violet-500" />
        Shipping Address
      </h3>
      
      <div className="space-y-5">
        <div className="flex gap-3">
          <div className="mt-1">
            <Navigation className="w-4 h-4 text-slate-400" />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Full Address</p>
            <p className="text-sm font-bold text-slate-900 leading-relaxed">
              {address.fullName && <span className="block mb-1">{address.fullName}</span>}
              {address.address || address.address_line1}
              {address.address_line2 && <span className="block">{address.address_line2}</span>}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex gap-3">
            <div className="mt-1">
              <Building className="w-4 h-4 text-slate-400" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">City</p>
              <p className="text-sm font-bold text-slate-900">{address.city || "N/A"}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="mt-1">
              <Building className="w-4 h-4 text-slate-400" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">State</p>
              <p className="text-sm font-bold text-slate-900">{address.state || "N/A"}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex gap-3">
            <div className="mt-1">
              <Hash className="w-4 h-4 text-slate-400" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pincode</p>
              <p className="text-sm font-bold text-slate-900">{address.pincode || "N/A"}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="mt-1">
              <Globe className="w-4 h-4 text-slate-400" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Country</p>
              <p className="text-sm font-bold text-slate-900">{address.country || "India"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Re-using Hash icon from lucide-react (was missing in imports but let's add it)
import { Hash } from "lucide-react";

export default ShippingAddressCard;
