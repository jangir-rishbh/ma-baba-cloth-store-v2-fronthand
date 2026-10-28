import type { Order, OrderAddress, OrderProduct } from "@/types/order";
import {
  notifyBackendError,
  safeFetch,
  isServerError,
} from "@/lib/api/backend-error";

function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/api/backend${normalized}`;
}

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok && isServerError(res.status)) {
    notifyBackendError({ status: res.status, endpoint: res.url });
  }
  try {
    return await res.json();
  } catch {
    if (!res.ok && !isServerError(res.status)) {
      notifyBackendError({ status: res.status, endpoint: res.url });
    }
    throw new Error(
      res.ok
        ? "Invalid response from server."
        : "Server error. Please contact the administrator."
    );
  }
}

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
};

export async function createOrder(payload: CreateOrderPayload) {
  const res = await safeFetch(apiUrl("/orders"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parseJson<{ success: boolean; data?: Order; message?: string }>(res);
  if (!res.ok || !body.success) {
    throw new Error(body.message || "Failed to create order");
  }
  return body.data as Order;
}

export async function getMyOrders(userId: number) {
  const res = await safeFetch(apiUrl(`/orders/my-orders?userId=${encodeURIComponent(userId.toString())}`), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  const body = await parseJson<{ success: boolean; data?: Order[]; message?: string }>(res);
  if (!res.ok || !body.success) {
    throw new Error(body.message || "Failed to fetch orders");
  }
  return body.data ?? [];
}

export async function fetchOrderDetails(id: string | number): Promise<Order> {
  const res = await safeFetch(apiUrl(`/orders/${id}`), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  const body = await parseJson<{ success: boolean; data?: Order; message?: string }>(res);
  if (!res.ok || !body.success || !body.data) {
    throw new Error(body.message || "Failed to fetch order details");
  }
  return body.data;
}

export async function cancelOrder(id: string | number, reason: string): Promise<Order> {
  const res = await safeFetch(apiUrl(`/orders/${id}/cancel`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason }),
  });
  const body = await parseJson<{ success: boolean; data?: Order; message?: string }>(res);
  if (!res.ok || !body.success || !body.data) {
    throw new Error(body.message || "Failed to cancel order");
  }
  return body.data;
}

export async function requestReturn(id: string | number, reason: string): Promise<Order> {
  const res = await safeFetch(apiUrl(`/orders/${id}/return`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason }),
  });
  const body = await parseJson<{ success: boolean; data?: Order; message?: string }>(res);
  if (!res.ok || !body.success || !body.data) {
    throw new Error(body.message || "Failed to submit return request");
  }
  return body.data;
}

export type RazorpayOrderResponse = {
  success: boolean;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  message?: string;
};

export async function createRazorpayOrder(amount: number): Promise<RazorpayOrderResponse> {
  const res = await safeFetch(apiUrl("/payment/create-order"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount }),
  });
  const body = await parseJson<RazorpayOrderResponse>(res);
  if (!res.ok || !body.success) {
    throw new Error(body.message || "Failed to create payment order");
  }
  return body;
}

export type VerifyPaymentPayload = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export async function verifyRazorpayPayment(payload: VerifyPaymentPayload) {
  const res = await safeFetch(apiUrl("/payment/verify"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parseJson<{
    success: boolean;
    verified: boolean;
    message?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  }>(res);
  if (!res.ok || !body.success || !body.verified) {
    throw new Error(body.message || "Payment verification failed");
  }
  return body;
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
