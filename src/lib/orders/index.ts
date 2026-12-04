import type { Order, OrderAddress, OrderProduct } from "@/types/order";
import { request } from "@/lib/api";

export type CreateOrderPayload = {
  userId: number;
  addressId?: number;
  products: OrderProduct[];
  address: OrderAddress;
  paymentMethod: "cod" | "razorpay";
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus: string;
  totalAmount: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  isDirectBuy?: boolean;
};

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const res = await request<Order>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!res.success || !res.data) {
    throw new Error(res.message || "Failed to create order");
  }
  return res.data;
}

export async function getMyOrders(userId: number): Promise<Order[]> {
  const res = await request<Order[]>(`/orders/my-orders?userId=${encodeURIComponent(userId.toString())}`, {
    method: "GET",
  });
  if (!res.success) {
    throw new Error(res.message || "Failed to fetch orders");
  }
  return res.data ?? [];
}

export async function fetchOrderDetails(id: string | number): Promise<Order> {
  const res = await request<Order>(`/orders/${id}`, {
    method: "GET",
  });
  if (!res.success || !res.data) {
    throw new Error(res.message || "Failed to fetch order details");
  }
  return res.data;
}

export async function cancelOrder(id: string | number, reason: string): Promise<Order> {
  const res = await request<Order>(`/orders/${id}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
  if (!res.success || !res.data) {
    throw new Error(res.message || "Failed to cancel order");
  }
  return res.data;
}

export async function requestReturn(id: string | number, reason: string): Promise<Order> {
  const res = await request<Order>(`/orders/${id}/return`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
  if (!res.success || !res.data) {
    throw new Error(res.message || "Failed to submit return request");
  }
  return res.data;
}

export type RazorpayOrderResponse = {
  success: boolean;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  message?: string;
};

export async function createRazorpayOrder(
  amount: number,
  deliveryContext?: {
    addressId?: number;
    pincode?: string;
    city?: string;
    state?: string;
    productIds?: number[];
    subtotal?: number;
    totalQty?: number;
  }
): Promise<RazorpayOrderResponse> {
  const res = await request<RazorpayOrderResponse>("/payment/create-order", {
    method: "POST",
    body: JSON.stringify({ amount, ...(deliveryContext || {}) }),
  });
  const data = res.data || (res as unknown as RazorpayOrderResponse);
  if (!res.success || !data?.orderId) {
    throw new Error(res.message || "Failed to create payment order");
  }
  return data;
}

export type VerifyPaymentPayload = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export async function verifyRazorpayPayment(payload: VerifyPaymentPayload) {
  const res = await request<{ verified: boolean }>("/payment/verify", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  const isVerified = Boolean(res.data?.verified ?? (res as unknown as { verified?: boolean }).verified);
  if (!res.success || !isVerified) {
    throw new Error(res.message || "Payment verification failed");
  }
  return res.data ?? res;
}

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}
