"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  ChevronLeft, 
  Package, 
  MapPin, 
  User, 
  Loader2 
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

async function fetchOrderDetails(id: string) {
  const url = `/api/backend/orders/${id}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch order details");
  return res.json();
}

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    fetchOrderDetails(id)
      .then((res) => setOrder(res.data))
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

  const formatDate = (iso: string) => {
    if (!iso) return "N/A";
    return new Date(iso).toLocaleDateString('en-IN', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const subtotal = order.products.reduce((acc: number, item: any) => acc + (item.subtotal || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans">
      <div className="max-w-5xl mx-auto px-4 pt-8 sm:pt-12">
        {/* Navigation */}
        <Link href="/orders" className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors mb-8 group">
          <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to My Orders
        </Link>

        {/* Header Section */}
        <div className="mb-10">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Order Details</h1>
          <p className="text-slate-500 mt-2 font-medium">
            Complete information about your purchase.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* 1. Order Information */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">Order Information</h2>
              </div>
              <div className="p-6 grid grid-cols-2 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Order ID</p>
                  <p className="text-sm font-black text-slate-900">#{order.id.toString().toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Order Date</p>
                  <p className="text-sm font-bold text-slate-700">{formatDate(order.createdAt)}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Order Status</p>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100">
                    {order.orderStatus}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Payment Status</p>
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border ${
                    order.paymentStatus?.toLowerCase() === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                  }`}>
                    {order.paymentStatus}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Payment Method</p>
                  <p className="text-sm font-bold text-slate-700 uppercase">{order.paymentMethod}</p>
                </div>
                {order.razorpayOrderId && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Transaction ID</p>
                    <p className="text-sm font-bold text-slate-700 truncate" title={order.razorpayOrderId}>{order.razorpayOrderId}</p>
                  </div>
                )}
              </div>
            </section>

            {/* 2. Ordered Products */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">Ordered Products</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {order.products.map((item: any, idx: number) => (
                  <div key={idx} className="p-6 flex gap-6">
                    <div className="relative h-24 w-20 bg-slate-50 rounded-lg overflow-hidden border border-slate-100 flex-shrink-0">
                      {item.image ? (
                        <Image src={item.image} alt={item.title} fill className="object-cover" sizes="80px" />
                      ) : (
                        <div className="flex items-center justify-center h-full text-slate-200">
                          <Package size={32} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm line-clamp-2">{item.title}</h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                            {item.selectedSize && item.selectedSize !== 'N/A' && <span>Size: <span className="text-slate-900">{item.selectedSize}</span></span>}
                            {item.selectedColor && item.selectedColor !== 'Default' && <span>Color: <span className="text-slate-900">{item.selectedColor}</span></span>}
                            <span>Qty: <span className="text-slate-900">{item.quantity}</span></span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-slate-900">₹{Number(item.subtotal || 0).toLocaleString('en-IN')}</p>
                          <p className="text-[10px] font-bold text-slate-400 mt-0.5">₹{Number(item.price || 0).toLocaleString('en-IN')} / unit</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Price Breakdown & Payment Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Price Breakdown */}
              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">Price Breakdown</h2>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 font-medium">Subtotal</span>
                    <span className="text-slate-900 font-bold">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500 font-medium">Shipping Charge</span>
                    <span className="text-emerald-600 font-bold">FREE</span>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-sm font-black text-slate-900 uppercase tracking-wider">Total Amount</span>
                    <span className="text-xl font-black text-slate-900">₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </section>

              {/* Payment Details */}
              <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                  <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">Payment Details</h2>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Method</p>
                    <p className="text-sm font-bold text-slate-700 uppercase">{order.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                    <p className="text-sm font-bold text-slate-700 capitalize">{order.paymentStatus}</p>
                  </div>
                  {order.razorpayPaymentId && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Razorpay Payment ID</p>
                      <p className="text-sm font-bold text-slate-700 truncate" title={order.razorpayPaymentId}>{order.razorpayPaymentId}</p>
                    </div>
                  )}
                  {order.paymentStatus?.toLowerCase() === 'paid' && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Paid Date</p>
                      <p className="text-sm font-bold text-slate-700">{formatDate(order.createdAt)}</p>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>

          {/* Sidebar Area */}
          <aside className="space-y-8">
            {/* 4. Customer Details */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8">
              <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-wider flex items-center gap-2">
                <User size={16} className="text-slate-400" />
                Customer Details
              </h3>
              <div className="space-y-5">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Full Name</p>
                  <p className="text-sm font-bold text-slate-900">{order.customer?.name || "Guest User"}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Email Address</p>
                  <p className="text-sm font-bold text-slate-700 break-all">{order.customer?.email}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Phone Number</p>
                  <p className="text-sm font-bold text-slate-700">{order.customer?.phone || "N/A"}</p>
                </div>
              </div>
            </section>

            {/* 5. Shipping Address */}
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8">
              <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-wider flex items-center gap-2">
                <MapPin size={16} className="text-slate-400" />
                Shipping Address
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Full Address</p>
                  <p className="text-sm font-bold text-slate-900 leading-relaxed">
                    {order.shippingAddress?.address_line1}
                    {order.shippingAddress?.address_line2 && <><br />{order.shippingAddress.address_line2}</>}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">City</p>
                    <p className="text-xs font-bold text-slate-700">{order.shippingAddress?.city}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">State</p>
                    <p className="text-xs font-bold text-slate-700">{order.shippingAddress?.state}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Pincode</p>
                    <p className="text-xs font-bold text-slate-700">{order.shippingAddress?.pincode}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Country</p>
                    <p className="text-xs font-bold text-slate-700">{order.shippingAddress?.country || "India"}</p>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
