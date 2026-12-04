export type OrderProduct = {
  id?: number;
  productId?: number;
  variantId: number;
  quantity: number;
  priceAtPurchase: number;
  subtotal?: number;
  // Metadata / UI helpers
  title?: string;
  name?: string;
  slug?: string | null;
  categorySlug?: string | null;
  rootCategorySlug?: string | null;
  canonicalUrl?: string | null;
  image?: string | null;
  selectedSize?: string | null;
  selectedColor?: string | null;
  cartItemId?: number;
};

export type OrderAddress = {
  id?: number;
  userId?: number;
  addressLine1?: string;
  addressLine2?: string;
  address_line1?: string;
  address_line2?: string;
  houseNo?: string;
  roadArea?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  fullName?: string;
  phone?: string;
  label?: string;
  isDefault?: boolean;
};

export type OrderShipment = {
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string | null;
  estimatedDelivery?: string | null;
  estimatedDeliveryStart?: string | null;
  estimatedDeliveryRange?: string | null;
  zoneName?: string | null;
  serviceablePincode?: string | null;
  minDeliveryDays?: number | null;
  maxDeliveryDays?: number | null;
  shippingFee?: number | null;
  codFee?: number | null;
  dispatchNote?: string | null;
  status?: string;
  shippedAt?: string;
  notes?: string | null;
};

export type OrderRefund = {
  id: string;
  amount: number;
  reason: string;
  status?: string;
  createdAt: string;
};

export type OrderTimelineEvent = {
  id: string;
  type?: string;
  status?: string;
  message: string;
  createdAt?: string;
  timestamp?: string;
  time?: string;
  actor?: string;
};

export type Order = {
  id: string | number;
  orderNumber?: string;
  userId: number;
  addressId?: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  totalAmount: number;
  subtotal?: number;
  discount?: number;
  shippingFee?: number;
  codFee?: number;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  createdAt: string;
  customerName?: string;
  customer?: {
    name?: string;
    email?: string | null;
    phone?: string | null;
  };
  shippingAddress?: OrderAddress;
  products?: OrderProduct[];
  shipment?: OrderShipment;
  refunds?: OrderRefund[];
  totalRefunded?: number;
  timeline?: OrderTimelineEvent[];
};

export type PaymentMethod = "cod" | "razorpay";
