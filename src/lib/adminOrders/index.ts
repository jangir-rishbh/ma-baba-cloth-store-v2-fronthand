import {
  ORDER_STATUSES,
  type AdminOrderDetail,
  type AdminOrderListItem,
  type OrdersListMeta,
  type OrdersListParams,
  type OrderStatus,
} from "@/types/admin/order";
import {
  notifyBackendError,
  safeFetch,
  isServerError,
} from "@/lib/api/backend-error";

function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/api/backend${normalized}`;
}

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
  meta?: OrdersListMeta;
};

async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
  if (!res.ok && isServerError(res.status)) {
    notifyBackendError({ status: res.status, endpoint: res.url });
  }
  try {
    return await res.json();
  } catch {
    if (!res.ok && !isServerError(res.status)) {
      notifyBackendError({ status: res.status, endpoint: res.url });
    }
    throw new Error(`Server error (${res.status}). Please contact the administrator.`);
  }
}

function buildQuery(params: Record<string, string | number | undefined>) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") qs.set(key, String(value));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

export async function fetchAdminOrders(params: OrdersListParams = {}) {
  const query = buildQuery({
    page: params.page,
    limit: params.limit,
    search: params.search,
    status: params.status,
    payment: params.payment,
    dateFrom: params.dateFrom,
    dateTo: params.dateTo,
  });
  const res = await safeFetch(apiUrl(`/admin/orders${query}`), { cache: "no-store" });
  const body = await parseResponse<AdminOrderListItem[]>(res);
  if (!body.success) throw new Error(body.message || "Failed to fetch orders");
  return { orders: body.data ?? [], meta: body.meta };
}

export async function fetchAdminOrder(id: string) {
  const res = await safeFetch(apiUrl(`/admin/orders/${id}`), { cache: "no-store" });
  const body = await parseResponse<AdminOrderDetail>(res);
  if (!res.ok || !body.success || !body.data) {
    throw new Error(body.message || "Order not found");
  }
  return body.data;
}

export async function updateAdminOrderStatus(
  id: string,
  orderStatus: OrderStatus,
  note?: string
) {
  const res = await safeFetch(apiUrl(`/admin/orders/${id}/status`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderStatus, note }),
  });
  const body = await parseResponse<AdminOrderDetail>(res);
  if (!res.ok || !body.success || !body.data) {
    throw new Error(body.message || "Failed to update status");
  }
  return body.data;
}

export async function addAdminOrderNote(id: string, content: string, isPrivate = true) {
  const res = await safeFetch(apiUrl(`/admin/orders/${id}/notes`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content, isPrivate }),
  });
  const body = await parseResponse<AdminOrderDetail>(res);
  if (!res.ok || !body.success || !body.data) {
    throw new Error(body.message || "Failed to add note");
  }
  return body.data;
}

export function formatOrderDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function formatMoney(amount: number | null | undefined) {
  if (amount == null) return "₹0";
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function statusLabel(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatProductsSummary(productsCount: number, totalQuantity: number) {
  const productText = productsCount === 1 ? "Product" : "Products";
  return `${productsCount} ${productText} · Qty ${totalQuantity}`;
}

export function formatPaymentMethod(method: string | null | undefined) {
  if (!method) return "N/A";
  const m = method.trim().toLowerCase();
  if (m === "razorpay") return "Razorpay";
  if (m === "cod") return "COD";
  return method;
}

export function normalizePaymentStatus(status: string | null | undefined) {
  if (!status) return "Pending";
  const s = status.trim().toLowerCase();
  if (s === "paid") return "Paid";
  if (s === "failed") return "Failed";
  return "Pending";
}

export function isPaymentPaid(status: string | null | undefined) {
  return normalizePaymentStatus(status) === "Paid";
}

export function normalizeOrderStatus(status: string | null | undefined): OrderStatus | string {
  if (!status) return "Pending";
  const s = status.trim().toLowerCase();
  const match = ORDER_STATUSES.find((item) => item.toLowerCase() === s);
  return match ?? "Pending";
}

export function isPendingOrderStatus(status: string | null | undefined) {
  return normalizeOrderStatus(status) === "Pending";
}
