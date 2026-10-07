export type OrderProduct = {
  productId: number;
  variantId: number;
  quantity: number;
  priceAtPurchase: number;
  // Metadata / UI helpers
  title?: string;
  name?: string;
  image?: string;
  selectedSize?: string;
  selectedColor?: string;
};

export type OrderAddress = {
  id: number;
  userId: number;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  fullName?: string;
  phone?: string;
  label?: string;
  isDefault?: boolean;
};

export type Order = {
  id: string | number;
  userId: number;
  addressId: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  totalAmount: number;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  createdAt: string;
  customerName?: string;
  shippingAddress?: OrderAddress;
  // Optional relations
  products?: OrderProduct[];
};

export type PaymentMethod = "cod" | "razorpay";
