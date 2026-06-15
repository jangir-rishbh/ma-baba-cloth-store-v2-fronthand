"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { 
  ChevronLeft, 
  Package, 
  Truck, 
  CreditCard, 
  Calendar, 
  MapPin, 
  User, 
  Phone, 
  Mail,
  CheckCircle2,
  Clock,
  Box,
  XCircle,
  RefreshCcw,
  Loader2
} from "lucide-react";
import { getStoredUser } from "@/lib/auth";
import { useToast } from "@/components/ui/ToastProvider";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

async function fetchOrderDetails(id: string) {
  const url = `${API_BASE}/api/orders/${id}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch order details");
  return res.json();
}

async function updateStatus(id: string, status: string) {
  const url = `${API_BASE}/api/admin/orders/${id}/status`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderStatus: status }),
  });
  if (!res.ok) throw new Error("Failed to update status");
  return res.json();
}

const statusSteps = [
  { label: "Pending", icon: Clock, color: "text-amber-500", bg: "bg-amber-50" },
  { label: "Placed", icon: Package, color: "text-slate-500", bg: "bg-slate-50" },
  { label: "Processing", icon: Box, color: "text-blue-500", bg: "bg-blue-50" },
  { label: "Shipped", icon: Truck, color: "text-purple-500", bg: "bg-purple-50" },
  { label: "Out for Delivery", icon: MapPin, color: "text-amber-500", bg: "bg-amber-50" },
  { label: "Delivered", icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
];

const allStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled", "Refunded"];

export default function OrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const { showToast } = useToast();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = getStoredUser();
    setUser(storedUser);
    
    fetchOrderDetails(id)
      .then((res) => setOrder(res.data))
      .catch((err) => showToast(err.message, "error"))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleStatusUpdate = async (newStatus: string) => {
    setUpdating(true);
    try {
      await updateStatus(id, newStatus);
      setOrder({ ...order, orderStatus: newStatus });
      showToast(`Order status updated to ${newStatus}`, "success");
    } catch (err: any) {
      showToast(err.message, "error");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="h-8 w-8 animate-spin text-pink-600" />
      </div>
    );
  }

  if (!order) return null;

  const currentStepIndex = statusSteps.findIndex(s => 
    s.label.toLowerCase() === (order.orderStatus || "").toLowerCase()
  );

  return (
    <div className="min-h-screen bg-[#fafafa] pb-20 font-sans">
      <div className="max-w-5xl mx-auto px-4 pt-8 sm:pt-12">
        {/* Navigation */}
        <Link href="/orders" className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-pink-600 transition-colors mb-6 group">
          <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to Orders
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">Order Details</h1>
            <p className="text-gray-500 mt-2 font-medium flex items-center gap-2">
              Order <span className="text-gray-900 font-bold">{order.orderNumber}</span> 
              • Placed on {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Section 1: Order Summary & Timeline */}
            <section className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm">
              <h2 className="text-lg font-black text-gray-900 mb-8">Order Journey</h2>
              
              <div className="relative flex justify-between items-start mb-12">
                <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-100 -z-0" />
                <div 
                  className="absolute top-5 left-0 h-0.5 bg-pink-500 transition-all duration-500 -z-0" 
                  style={{ width: `${Math.max(0, (currentStepIndex / (statusSteps.length - 1)) * 100)}%` }}
                />
                
                {statusSteps.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = idx <= currentStepIndex;
                  const isCurrent = idx === currentStepIndex;
                  
                  return (
                    <div key={step.label} className="relative z-10 flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                        isActive ? 'bg-pink-600 text-white shadow-lg shadow-pink-200 scale-110' : 'bg-white border-2 border-gray-100 text-gray-300'
                      }`}>
                        <Icon size={18} />
                      </div>
                      <p className={`mt-3 text-[10px] font-black uppercase tracking-wider ${isActive ? 'text-gray-900' : 'text-gray-400'}`}>
                        {step.label}
                      </p>
                      {isCurrent && (
                        <span className="mt-1 w-1.5 h-1.5 rounded-full bg-pink-600 animate-pulse" />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-gray-50">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    order.orderStatus === 'Cancelled' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    {order.orderStatus}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Payment</p>
                  <p className="text-xs font-bold text-gray-900 capitalize">{order.paymentMethod} • {order.paymentStatus}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Items</p>
                  <p className="text-xs font-bold text-gray-900">{order.products.length} Products</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total</p>
                  <p className="text-sm font-black text-pink-600">₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</p>
                </div>
              </div>
            </section>

            {/* Section 4: Ordered Products Table */}
            <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
              <div className="p-6 sm:p-8 border-b border-gray-50">
                <h2 className="text-lg font-black text-gray-900">Items in this Order</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50/50">
                      <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Product</th>
                      <th className="px-4 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Quantity</th>
                      <th className="px-4 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Price</th>
                      <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {order.products.map((item: any, idx: number) => (
                      <tr key={idx} className="group hover:bg-gray-50/30 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="relative h-16 w-12 bg-gray-50 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0">
                              {item.image ? (
                                <Image src={item.image} alt={item.title} fill className="object-cover" sizes="48px" />
                              ) : (
                                <Package className="h-full w-full p-4 text-gray-200" />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-sm line-clamp-1">{item.title}</p>
                              <p className="text-[10px] text-gray-400 mt-1 font-bold uppercase tracking-wider">
                                {item.selectedSize} / {item.selectedColor}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-6 font-bold text-gray-700 text-sm">{item.quantity}</td>
                        <td className="px-4 py-6 font-bold text-gray-700 text-sm">₹{Number(item.price || 0).toLocaleString('en-IN')}</td>
                        <td className="px-8 py-6 font-black text-gray-900 text-sm text-right">
                          ₹{Number((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="bg-gray-50/50 px-8 py-6 flex justify-between items-center">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Grand Total</span>
                <span className="text-2xl font-black text-gray-900">₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</span>
              </div>
            </section>
          </div>

          <aside className="space-y-8">
            {/* Section 2: Customer Information */}
            <section className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm">
              <h3 className="text-sm font-black text-gray-900 mb-6 uppercase tracking-wider border-b border-gray-50 pb-4">Customer Details</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <User size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Name</p>
                    <p className="text-sm font-bold text-gray-900">{order.customer?.name || "Guest User"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <Mail size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email</p>
                    <p className="text-sm font-bold text-gray-900 break-all">{order.customer?.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                    <Phone size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Phone</p>
                    <p className="text-sm font-bold text-gray-900">{order.customer?.phone || "Not Provided"}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Shipping Address */}
            <section className="bg-white rounded-3xl border border-gray-100 p-6 sm:p-8 shadow-sm">
              <h3 className="text-sm font-black text-gray-900 mb-6 uppercase tracking-wider border-b border-gray-50 pb-4">Shipping Address</h3>
              <div className="flex items-start gap-4 mb-6">
                <div className="p-2 bg-pink-50 text-pink-600 rounded-lg flex-shrink-0">
                  <MapPin size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Delivery To</p>
                  <p className="text-sm font-bold text-gray-900 leading-relaxed">
                    {order.shippingAddress?.address_line1}
                    {order.shippingAddress?.address_line2 && <><br />{order.shippingAddress.address_line2}</>}
                    <br />
                    {order.shippingAddress?.city}, {order.shippingAddress?.state}
                    <br />
                    {order.shippingAddress?.pincode}
                    <br />
                    {order.shippingAddress?.country}
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
