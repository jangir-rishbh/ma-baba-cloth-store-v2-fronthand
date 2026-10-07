export const ORDER_STATUSES = [
  "Pending",
  "Placed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
  "Refunded",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["Pending", "Paid", "Failed"] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type AdminOrderListItem = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string | null;
  productsCount: number;
  lineItemsCount: number;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod: string;
  orderStatus: OrderStatus | string;
  createdAt: string;
};

export type AdminOrderLineItem = {
  productId: number;
  title: string;
  image: string;
  price: number;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  variantAttributes: Record<string, string> | null;
  lineTotal: number;
};

export type AdminOrderNote = {
  id: string;
  content: string;
  isPrivate?: boolean;
  createdAt: string;
  author?: string;
};

export type AdminOrderTimelineEntry = {
  id: string;
  type?: string;
  status?: string;
  message: string;
  createdAt: string;
  actor?: string;
};

export type AdminOrderDetail = {
  id: string;
  orderNumber: string;
  userId: string;
  customer: {
    name: string;
    email: string | null;
    phone: string | null;
  };
  shippingAddress: {
    fullName?: string;
    phone?: string;
    address?: string;
    address_line1?: string;
    address_line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  };
  products: AdminOrderLineItem[];
  payment: {
    method: string;
    status: string;
    razorpayOrderId?: string | null;
    razorpayPaymentId?: string | null;
  };
  subtotal: number;
  totalAmount: number;
  orderStatus: OrderStatus | string;
  notes: AdminOrderNote[];
  timeline: AdminOrderTimelineEntry[];
  createdAt: string;
};

export type OrdersListParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  payment?: string;
  dateFrom?: string;
  dateTo?: string;
};

export type OrdersListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
