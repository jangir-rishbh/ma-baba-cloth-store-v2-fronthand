export type OrderProduct = {
  productId: number;
  title: string;
  image: string;
  price: number;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
};

export type OrderAddress = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export type Order = {
  id: string;
  userId: string;
  products: OrderProduct[];
  address: OrderAddress;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  totalAmount: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  createdAt: string;
};

export type PaymentMethod = "cod" | "razorpay";
