'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  MapPin,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Phone,
  User,
  Building,
  Loader2,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/ui/ToastProvider';
import PaymentMethodSelector from '@/components/checkout/PaymentMethodSelector';
import OrderPlacedSuccess from '@/components/checkout/OrderPlacedSuccess';
import { getStoredUser } from '@/lib/auth';
import { getProfile, removeFromCart } from '@/lib/api';
import {
  createOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  loadRazorpayScript,
} from '@/lib/orders';
import type { Order, OrderAddress, OrderProduct, PaymentMethod } from '@/types/order';
import { notifyCartChange } from '@/lib/auth';

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
};

type CheckoutLineItem = {
  productId: number;
  variantId?: number;
  title: string;
  image: string;
  price: number;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  cartItemId?: number;
};

export default function CheckoutPage() {
  return (
    <React.Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutContent />
    </React.Suspense>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-[#fafafa] animate-pulse">
      <div className="h-20 bg-white border-b" />
      <div className="max-w-7xl mx-auto px-4 py-12 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 h-96 bg-gray-200 rounded-2xl" />
        <div className="lg:col-span-5 h-80 bg-gray-200 rounded-2xl" />
      </div>
    </div>
  );
}

function CheckoutContent() {
  const router = useRouter();
  const { showToast } = useToast();
  const { cartItems, refreshCart } = useCart();
  const searchParams = useSearchParams();

  const [directOrder, setDirectOrder] = useState<CheckoutLineItem[] | null>(null);
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [profileEmail, setProfileEmail] = useState('');
  const [orderSuccess, setOrderSuccess] = useState<{
    order: Order;
    paymentMethod: PaymentMethod;
  } | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    saveAddress: true,
  });

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      showToast('Please login to checkout', 'info');
      router.replace('/login');
      return;
    }

    setProfileEmail(user.email);
    setFormData((prev) => ({
      ...prev,
      fullName: user.full_name || prev.fullName,
      email: user.email || prev.email,
      phone: user.phone || prev.phone,
    }));

    getProfile(user.email)
      .then((res) => {
        if (res.success && res.data) {
          setFormData((prev) => ({
            ...prev,
            fullName: res.data!.full_name || prev.fullName,
            email: res.data!.email || prev.email,
            phone: res.data!.phone || prev.phone,
          }));
        }
      })
      .catch(() => {});
  }, [router, showToast]);

  useEffect(() => {
    const productId = searchParams.get('id');
    if (productId) {
      const img = searchParams.get('image');
      setDirectOrder([
        {
          productId: parseInt(productId, 10),
          variantId: searchParams.get('variantId') ? parseInt(searchParams.get('variantId')!, 10) : undefined,
          title: searchParams.get('name') || 'Product',
          price: parseFloat(searchParams.get('price') || '0'),
          image: img && img !== 'null' ? img : '',
          quantity: parseInt(searchParams.get('quantity') || '1', 10),
          selectedSize: searchParams.get('size') || 'N/A',
          selectedColor: searchParams.get('color') || 'Default',
        },
      ]);
    }
  }, [searchParams]);

  const checkoutItems: CheckoutLineItem[] = useMemo(() => {
    if (directOrder) return directOrder;
    return cartItems.map((item) => {
      const p = item.product;
      const data = item.product_data as Record<string, unknown> | null | undefined;
      return {
        productId: item.product_id,
        variantId: item.variant_id || (data?.variantId as number),
        title: p?.name || (data?.name as string) || 'Product',
        image: p?.image || (data?.image as string) || '',
        price: Number(p?.price ?? data?.price ?? 0),
        quantity: item.quantity ?? 1,
        selectedSize: (data?.selectedSize as string) || 'N/A',
        selectedColor: (data?.selectedColor as string) || 'Default',
        cartItemId: item.id,
      };
    });
  }, [directOrder, cartItems]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const subtotal = checkoutItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = 40;
  const discount = subtotal > 0 ? 150 : 0;
  const total = Math.max(0, subtotal + shipping - discount);

  const addressPayload = useCallback((): OrderAddress => {
    const user = getStoredUser();
    return {
      id: 0, // Backend will generate this or we'll fetch existing
      userId: user?.id || 0,
      addressLine1: formData.address.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode.trim(),
      country: 'India',
    };
  }, [formData]);

  const productsPayload = useCallback((): OrderProduct[] =>
    checkoutItems.map((item) => ({
      productId: item.productId,
      variantId: item.variantId || 0,
      title: item.title,
      image: item.image,
      priceAtPurchase: item.price,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      quantity: item.quantity,
    })), [checkoutItems]);

  const validateAddress = () => {
    const required = ['fullName', 'phone', 'address', 'city', 'state', 'pincode'] as const;
    for (const field of required) {
      if (!formData[field].trim()) {
        showToast('Please fill all delivery address fields', 'error');
        return false;
      }
    }
    if (checkoutItems.length === 0) {
      showToast('Your cart is empty', 'error');
      return false;
    }
    return true;
  };

  const clearCartAfterOrder = async () => {
    if (directOrder) return;
    await Promise.all(
      cartItems
        .filter((item) => item.id)
        .map((item) => removeFromCart(item.id).catch(() => null))
    );
    notifyCartChange();
    await refreshCart();
  };

  const placeOrder = async (opts: {
    paymentMethod: PaymentMethod;
    paymentStatus: 'pending' | 'paid';
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
  }) => {
    const user = getStoredUser();
    if (!user) throw new Error('Not logged in');

    const order = await createOrder({
      userId: user.id,
      products: productsPayload(),
      address: addressPayload(),
      paymentMethod: opts.paymentMethod,
      paymentStatus: opts.paymentStatus,
      orderStatus: 'pending',
      totalAmount: total,
      razorpayOrderId: opts.razorpayOrderId,
      razorpayPaymentId: opts.razorpayPaymentId,
    });

    await clearCartAfterOrder();
    return order;
  };

  const showOrderSuccess = (order: Order, method: PaymentMethod) => {
    setOrderSuccess({ order, paymentMethod: method });
  };

  const handleCodOrder = async () => {
    setProcessing(true);
    try {
      const order = await placeOrder({ paymentMethod: 'cod', paymentStatus: 'pending' });
      setProcessing(false);
      showOrderSuccess(order, 'cod');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to place order', 'error');
      setProcessing(false);
    }
  };

  const handleRazorpayPayment = async () => {
    setProcessing(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Failed to load Razorpay. Check your connection.');
      }

      const razorpayOrder = await createRazorpayOrder(total);
      const user = getStoredUser();

      const rzp = new window.Razorpay({
        key: razorpayOrder.keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'MA BABA CLOTH STORE',
        description: `Order for ${checkoutItems.length} item(s)`,
        order_id: razorpayOrder.orderId,
        prefill: {
          name: formData.fullName || user?.full_name || '',
          email: formData.email || user?.email || profileEmail,
          contact: formData.phone || user?.phone || '',
        },
        theme: { color: '#db2777' },
        handler: async (response) => {
          try {
            await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            const order = await placeOrder({
              paymentMethod: 'razorpay',
              paymentStatus: 'paid',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
            });
            setProcessing(false);
            showOrderSuccess(order, 'razorpay');
          } catch (err) {
            showToast(err instanceof Error ? err.message : 'Payment verification failed', 'error');
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            showToast('Payment cancelled', 'info');
          },
        },
      });

      rzp.on('payment.failed', (response) => {
        setProcessing(false);
        showToast(response.error?.description || 'Payment failed', 'error');
      });

      rzp.open();
    } catch (err) {
      setProcessing(false);
      showToast(err instanceof Error ? err.message : 'Could not start payment', 'error');
    }
  };

  const handleContinuePayment = async () => {
    if (!validateAddress()) return;

    if (step === 1) {
      setStep(2);
      return;
    }

    if (paymentMethod === 'cod') {
      await handleCodOrder();
    } else {
      await handleRazorpayPayment();
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900 font-sans selection:bg-pink-100 selection:text-pink-600">
      <AnimatePresence>
        {orderSuccess && (
          <OrderPlacedSuccess
            orderId={orderSuccess.order.id}
            totalAmount={Number(orderSuccess.order.totalAmount)}
            itemCount={checkoutItems.length}
            paymentMethod={orderSuccess.paymentMethod}
            customerName={formData.fullName || undefined}
          />
        )}
      </AnimatePresence>

      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => (step === 2 ? setStep(1) : window.history.back())}
            className="flex items-center text-gray-500 hover:text-black transition-colors group"
          >
            <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            <span className="hidden sm:inline font-medium">{step === 2 ? 'Back to address' : 'Back'}</span>
          </button>

          <div className="flex items-center gap-3 sm:gap-6">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    step >= s ? 'bg-black text-white' : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {step > s ? <CheckCircle2 size={16} /> : s}
                </span>
                <span className="hidden sm:inline ml-2 text-sm font-bold uppercase tracking-wider">
                  {s === 1 ? 'Address' : 'Payment'}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center text-green-600 font-bold text-sm bg-green-50 px-3 py-1.5 rounded-full">
            <ShieldCheck size={16} className="mr-1.5" />
            <span className="hidden sm:inline">Secure Checkout</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12"
        >
          <div className="lg:col-span-7 space-y-8">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.section
                  key="address"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  className="bg-white rounded-2xl shadow-sm border p-6 sm:p-10"
                >
                  <div className="flex items-center mb-8">
                    <div className="p-3 bg-gray-50 rounded-xl mr-4">
                      <MapPin size={24} className="text-black" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black tracking-tight">Delivery Address</h2>
                      <p className="text-gray-500 text-sm">Where should we send your order?</p>
                    </div>
                  </div>

                  <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Full Name</label>
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            placeholder="John Doe"
                            className="w-full pl-11 pr-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Phone Number</label>
                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="+91 98765 43210"
                            className="w-full pl-11 pr-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="you@email.com"
                        className="w-full px-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Complete Address</label>
                      <div className="relative">
                        <Building className="absolute left-4 top-4 text-gray-400" size={18} />
                        <textarea
                          name="address"
                          rows={3}
                          value={formData.address}
                          onChange={handleInputChange}
                          placeholder="House No, Street Name, Area..."
                          className="w-full pl-11 pr-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium resize-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {(['city', 'state', 'pincode'] as const).map((field) => (
                        <div key={field} className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1 capitalize">
                            {field === 'pincode' ? 'Pincode' : field}
                          </label>
                          <input
                            type="text"
                            name={field}
                            value={formData[field]}
                            onChange={handleInputChange}
                            className="w-full px-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium"
                          />
                        </div>
                      ))}
                    </div>
                  </form>
                </motion.section>
              ) : (
                <motion.section
                  key="payment"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="bg-white rounded-2xl shadow-sm border p-6 sm:p-10"
                >
                  <PaymentMethodSelector
                    selected={paymentMethod}
                    onSelect={setPaymentMethod}
                    disabled={processing}
                  />
                </motion.section>
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-6">
              <section className="bg-white rounded-2xl shadow-sm border p-6 sm:p-8">
                <h2 className="text-xl font-bold mb-6 flex items-center text-gray-900">
                  Order Summary
                  <span className="ml-3 bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-md">
                    {checkoutItems.length} Items
                  </span>
                </h2>

                <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {checkoutItems.map((item, idx) => (
                    <motion.div key={`${item.productId}-${idx}`} variants={itemVariants} className="flex space-x-4 group">
                      <div className="relative w-20 h-24 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-[10px] text-gray-400">
                            No Image
                          </div>
                        )}
                      </div>
                      <div className="flex-grow min-w-0">
                        <h3 className="font-bold text-sm line-clamp-1 text-gray-900">{item.title}</h3>
                        <p className="text-gray-500 text-xs mt-1">
                          Size: {item.selectedSize} | Color: {item.selectedColor} | Qty: {item.quantity}
                        </p>
                        <span className="font-black text-gray-900 mt-2 block">₹{item.price * item.quantity}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-100">
                  <div className="flex justify-between text-gray-500 text-sm">
                    <span>Subtotal</span>
                    <span className="text-gray-900 font-medium">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-500 text-sm">
                    <span>Shipping</span>
                    <span className="text-green-600 font-bold">₹{shipping}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-gray-500 text-sm">
                      <span>Discount</span>
                      <span className="text-pink-600 font-bold">-₹{discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-end pt-4 border-t border-gray-100">
                    <div>
                      <span className="text-gray-500 text-xs block mb-1">Total Amount</span>
                      <span className="text-3xl font-black text-gray-900">₹{total}</span>
                    </div>
                    {step === 2 && (
                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 block uppercase font-bold tracking-widest">Pay via</span>
                        <span className="text-sm font-bold text-gray-900 capitalize">
                          {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processing || checkoutItems.length === 0}
                  onClick={handleContinuePayment}
                  className="w-full mt-8 bg-pink-600 hover:bg-pink-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-5 rounded-xl font-black text-lg transition-all shadow-xl shadow-pink-900/20 active:scale-[0.98] flex items-center justify-center group"
                >
                  {processing ? (
                    <>
                      <Loader2 size={22} className="animate-spin mr-2" />
                      Processing...
                    </>
                  ) : step === 1 ? (
                    <>
                      CONTINUE TO PAYMENT
                      <ChevronRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  ) : paymentMethod === 'cod' ? (
                    'PLACE ORDER (COD)'
                  ) : (
                    'CONTINUE PAYMENT'
                  )}
                </button>
              </section>
            </div>
          </div>
        </motion.div>
      </main>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.03);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.15);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
