"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { Printer, X, Download, Package } from "lucide-react";
import type { Order } from "@/types/order";

interface Props {
  order: Order;
  onClose: () => void;
}

export default function CustomerInvoiceModal({ order, onClose }: Props) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const address = order.shippingAddress;
  const fullAddress = [
    address?.address_line1 || address?.addressLine1 || address?.houseNo,
    address?.address_line2 || address?.addressLine2 || address?.roadArea,
    address?.city,
    address?.state,
    address?.pincode,
    address?.country || "India",
  ]
    .filter(Boolean)
    .join(", ");

  const formatDate = (iso: string) => {
    if (!iso) return "N/A";
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const products = order.products || [];
  const subtotal = products.reduce(
    (acc, item) => acc + (item.subtotal || Number(item.priceAtPurchase || 0) * (item.quantity || 1)),
    0
  );
  const shippingFee = Number(
    order.shippingFee ?? Math.max(0, Number(order.totalAmount || 0) - subtotal)
  );
  const codFee = Number(order.codFee ?? order.shipment?.codFee ?? 0);
  const taxableBase = Math.round((subtotal / 1.05) * 100) / 100;
  const gstAmount = Math.round((subtotal - taxableBase) * 100) / 100;
  const refundTotal =
    typeof order.totalRefunded === "number" && order.totalRefunded > 0
      ? order.totalRefunded
      : (order.refunds || []).reduce((sum, r) => sum + Number(r?.amount || 0), 0);
  const isRefundedOrder =
    refundTotal > 0 || String(order.orderStatus || "").toLowerCase() === "refunded";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #customer-invoice,
          #customer-invoice * {
            visibility: visible;
          }
          #customer-invoice {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 24px;
            background: white;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="no-print p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="font-black text-slate-900 text-sm">Customer Order Receipt</h3>
            <p className="text-xs text-slate-500">Order #{String(order.id).toUpperCase()}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl transition shadow-xs"
            >
              <Printer size={14} />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Invoice */}
        <div className="p-8 overflow-y-auto" ref={printAreaRef}>
          <div id="customer-invoice" className="bg-white text-slate-900 font-sans space-y-6">
            <div className="flex items-start justify-between border-b-2 border-slate-900 pb-6">
              <div className="flex items-center gap-4">
                <div className="relative h-14 w-14 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0">
                  <Image
                    src="/logo.png"
                    alt="Ma Baba Cloth Store Logo"
                    width={56}
                    height={56}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900">MA BABA CLOTH STORE</h1>
                  <p className="text-xs text-slate-500 font-bold mt-0.5">Authentic Traditional & Modern Apparel</p>
                  <p className="text-xs text-slate-500">GSTIN: 08AABCM1234F1Z8</p>
                  <p className="text-xs text-slate-500">Website: https://www.mababa.store</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-slate-900">TAX INVOICE</p>
                <p className="text-xs text-slate-600 mt-1">Invoice #: {String(order.id).toUpperCase()}</p>
                <p className="text-xs text-slate-600">Date: {formatDate(order.createdAt)}</p>
                <p className="text-xs font-bold text-slate-900 uppercase mt-1">
                  Payment: {order.paymentMethod} ({order.paymentStatus})
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 text-xs">
              <div>
                <p className="font-black text-slate-400 uppercase tracking-widest text-[10px] mb-1">
                  Customer & Shipping Address:
                </p>
                <p className="font-bold text-slate-900 text-sm">
                  {order.customer?.name || order.customerName || address?.fullName || "Valued Customer"}
                </p>
                <p className="text-slate-600 mt-1 leading-relaxed">{fullAddress || "Address provided during checkout"}</p>
                <p className="text-slate-600 font-medium mt-1">
                  Phone: {order.customer?.phone || address?.phone || "N/A"}
                </p>
              </div>

              <div className="text-right space-y-1">
                <p className="font-black text-slate-400 uppercase tracking-widest text-[10px]">
                  Order Summary:
                </p>
                <p className="font-bold text-slate-900">Status: {order.orderStatus}</p>
                {order.shipment?.carrier && (
                  <p className="text-slate-600">Courier: {order.shipment.carrier}</p>
                )}
                {order.shipment?.trackingNumber && (
                  <p className="text-slate-600">AWB: {order.shipment.trackingNumber}</p>
                )}
              </div>
            </div>

            {/* Items Table */}
            <table className="w-full text-left text-xs border border-slate-200 mt-4">
              <thead className="bg-slate-100 uppercase text-[10px] font-black text-slate-600">
                <tr>
                  <th className="p-3 border-b">Item Details</th>
                  <th className="p-3 border-b text-center">Qty</th>
                  <th className="p-3 border-b text-right">Price</th>
                  <th className="p-3 border-b text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {products.map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-3">
                      <p className="font-bold text-slate-900">{item.title || "Product"}</p>
                      <p className="text-[10px] text-slate-400">
                        {[
                          item.selectedSize ? `Size: ${item.selectedSize}` : "",
                          item.selectedColor && item.selectedColor !== "Default"
                            ? `Color: ${item.selectedColor}`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" | ")}
                      </p>
                    </td>
                    <td className="p-3 text-center">{item.quantity}</td>
                    <td className="p-3 text-right">₹{Number(item.priceAtPurchase || 0).toLocaleString("en-IN")}</td>
                    <td className="p-3 text-right font-bold">
                      ₹{(Number(item.priceAtPurchase || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-end pt-4">
              <div className="w-72 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Taxable Value (Excl. 5% GST):</span>
                  <span className="font-semibold text-slate-800">₹{taxableBase.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>CGST + SGST (5% Incl.):</span>
                  <span className="font-semibold text-slate-800">₹{gstAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal (Incl. Tax):</span>
                  <span className="font-bold text-slate-900">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charges:</span>
                  <span className={`font-bold ${shippingFee > 0 ? "text-slate-900" : "text-emerald-600"}`}>
                    {shippingFee > 0
                      ? `₹${shippingFee.toLocaleString("en-IN")}`
                      : "FREE"}
                  </span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>COD Handling Fee:</span>
                    <span className="font-bold text-slate-900">
                      ₹{codFee.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-black text-slate-900 border-t-2 border-slate-900 pt-2">
                  <span>Grand Total:</span>
                  <span>₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}</span>
                </div>
                {isRefundedOrder && (
                  <div className="flex justify-between items-center text-xs font-bold text-purple-700 bg-purple-50 border border-purple-200 rounded-lg px-2.5 py-1.5 mt-2">
                    <span>Refund Issued:</span>
                    <span>
                      {refundTotal > 0
                        ? `₹${refundTotal.toLocaleString("en-IN")}`
                        : "Refunded"}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-8 border-t border-slate-100 text-[10px] text-slate-400 text-center">
              Thank you for shopping with Ma Baba Cloth Store! For questions or warranty assistance, contact support@mababacloth.com
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

