"use client";

import React from "react";
import Image from "next/image";
import { Package, ShoppingBag } from "lucide-react";
import { formatMoney } from "@/lib/adminOrders";
import type { AdminOrderLineItem } from "@/types/admin/order";

interface Props {
  items: AdminOrderLineItem[];
}

const OrderProductsTable: React.FC<Props> = ({ items }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
      <div className="p-6 border-b border-slate-50 flex items-center justify-between">
        <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-violet-600" />
          Products Table
        </h3>
        <span className="bg-slate-50 px-3 py-1 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {items.length} {items.length === 1 ? 'Item' : 'Items'}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Details</th>
              <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Selected Size</th>
              <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Selected Color</th>
              <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Quantity</th>
              <th className="px-4 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Price</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {items.map((item, idx) => (
              <tr key={idx} className="group hover:bg-slate-50/30 transition-colors">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-4">
                    <div className="relative h-14 w-12 bg-slate-50 rounded-lg overflow-hidden border border-slate-100 flex-shrink-0">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-300">
                          <Package size={20} />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm line-clamp-1">{item.title}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-bold">ID: {item.productId}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-5 text-center">
                  <span className="inline-block px-2 py-1 rounded bg-slate-50 text-[10px] font-black text-slate-600 uppercase">
                    {item.selectedSize || "N/A"}
                  </span>
                </td>
                <td className="px-4 py-5 text-center">
                  <span className="inline-block px-2 py-1 rounded bg-slate-50 text-[10px] font-black text-slate-600 uppercase">
                    {item.selectedColor || "Default"}
                  </span>
                </td>
                <td className="px-4 py-5 text-center font-bold text-slate-700 text-sm">
                  {item.quantity}
                </td>
                <td className="px-4 py-5 font-bold text-slate-700 text-sm">
                  {formatMoney(item.price)}
                </td>
                <td className="px-6 py-5 font-black text-slate-900 text-sm text-right">
                  {formatMoney(item.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderProductsTable;
