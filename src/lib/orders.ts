import type { Order, OrderAddress, OrderProduct } from "@/types/order";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (API_BASE) {
    const base = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;
    return `${base}${normalized}`;
  }
  return `/api/backend${normalized}`;
}

async function parseJson<T>(res: Response): Promise<T> {
  try {
    return await res.json();
  } catch {
    throw new Error(
      res.ok
        ? "Invalid response from server."
        : `Server error (${res.status}). Is the backend running?`
    );
  }
}

export type CreateOrderPayload = {
  userId: number;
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
  const res = await fetch(apiUrl("/orders"), {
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
  const res = await fetch(apiUrl(`/orders/my-orders?userId=${encodeURIComponent(userId.toString())}`), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  const body = await parseJson<{ success: boolean; data?: Order[]; message?: string }>(res);
  if (!res.ok || !body.success) {
    throw new Error(body.message || "Failed to fetch orders");
  }
  return body.data ?? [];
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
  const res = await fetch(apiUrl("/payment/create-order"), {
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
  const res = await fetch(apiUrl("/payment/verify"), {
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
