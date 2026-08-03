'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  MapPin,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Truck,
  Lock,
  Pencil,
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
import AddressForm, {
  EMPTY_ADDRESS_VALUES,
  type AddressFormHandle,
} from '@/components/address/AddressForm';
import type { AddressFormValues } from '@/types/address';
import { addSavedAddress, getDefaultAddress } from '@/lib/addressBook';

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
        <div className="lg:col-span-8 h-96 bg-gray-200 rounded-2xl" />
        <div className="lg:col-span-4 h-80 bg-gray-200 rounded-2xl" />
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

  const [formData, setFormData] = useState({ email: '' });
  const [prefill, setPrefill] = useState<Partial<AddressFormValues>>({});
  const [addressValues, setAddressValues] = useState<AddressFormValues>(EMPTY_ADDRESS_VALUES);
  const addressFormRef = useRef<AddressFormHandle>(null);
  const [editingAddress, setEditingAddress] = useState(false);

  // Estimated delivery date (today + 4 days, like typical e-commerce estimates)
  const deliveryDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  }, []);

  const isAddressComplete = useMemo(
    () =>
      !!(
        addressValues.fullName &&
        addressValues.phone &&
        addressValues.addressLine &&
        addressValues.locality &&
        addressValues.pincode &&
        addressValues.city &&
        addressValues.state
      ),
    [addressValues]
  );

  const showAddressForm = editingAddress || !isAddressComplete;

  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      showToast('Please login to checkout', 'info');
      router.replace('/login');
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- profile sync on mount
    setProfileEmail(user.email);
    setFormData((prev) => ({
      ...prev,
      email: user.email || prev.email,
    }));

    // Prefill from the default saved address (if any) + profile data
    const defaultAddr = getDefaultAddress();
    setPrefill({
      fullName: user.full_name || defaultAddr?.fullName || '',
      phone: user.phone || defaultAddr?.phone || '',
      altPhone: defaultAddr?.altPhone || '',
      addressLine: defaultAddr?.addressLine || '',
      locality: defaultAddr?.locality || '',
      landmark: defaultAddr?.landmark || '',
      pincode: defaultAddr?.pincode || '',
      city: defaultAddr?.city || '',
      state: defaultAddr?.state || '',
      addressType: defaultAddr?.addressType || 'home',
      isDefault: defaultAddr?.isDefault || false,
    });

    getProfile(user.email)
      .then((res) => {
        if (res.success && res.data) {
          setPrefill((prev) => ({
            ...prev,
            fullName: res.data!.full_name || prev.fullName,
            phone: res.data!.phone || prev.phone,
          }));
          setFormData((prev) => ({
            ...prev,
            email: res.data!.email || prev.email,
          }));
        }
      })
      .catch(() => {});
  }, [router, showToast]);

  useEffect(() => {
    const productId = searchParams.get('id');
    if (productId) {
      const img = searchParams.get('image');
      // eslint-disable-next-line react-hooks/set-state-in-effect -- parse direct-buy params on mount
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

  const subtotal = checkoutItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shipping = 40;
  const discount = subtotal > 0 ? 150 : 0;
  const total = Math.max(0, subtotal + shipping - discount);

  const addressPayload = useCallback((): OrderAddress => {
    const user = getStoredUser();
    const line1 = [addressValues.addressLine.trim(), addressValues.locality.trim()]
      .filter(Boolean)
      .join(', ');
    return {
      id: 0, // Backend will generate this or we'll fetch existing
      userId: user?.id || 0,
      addressLine1: line1,
      addressLine2: addressValues.landmark.trim() || undefined,
      city: addressValues.city.trim(),
      state: addressValues.state.trim(),
      pincode: addressValues.pincode.trim(),
      country: 'India',
      fullName: addressValues.fullName.trim(),
      phone: addressValues.phone.trim(),
      label: addressValues.addressType === 'home' ? 'Home' : 'Work',
      isDefault: addressValues.isDefault,
    };
  }, [addressValues]);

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
    if (checkoutItems.length === 0) {
      showToast('Your cart is empty', 'error');
      return false;
    }
    if (showAddressForm) {
      const valid = addressFormRef.current?.validate() ?? false;
      if (!valid) {
        showToast('Please fill all delivery address fields correctly', 'error');
      }
      return valid;
    }
    if (!isAddressComplete) {
      setEditingAddress(true);
      showToast('Please complete your delivery address', 'error');
      return false;
    }
    return true;
  };

  const handleDoneAddress = () => {
    if (addressFormRef.current?.validate()) {
      setEditingAddress(false);
    } else {
      showToast('Please fix the highlighted fields', 'error');
    }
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

    // Remember the address if the user asked us to save it
    if (addressValues.saveAddress) {
      addSavedAddress(addressValues);
    }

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
          name: addressValues.fullName || user?.full_name || '',
          email: formData.email || user?.email || profileEmail,
          contact: addressValues.phone || user?.phone || '',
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
    if (step === 1) {
      if (!validateAddress()) return;
      setEditingAddress(false);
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
            customerName={addressValues.fullName || undefined}
          />
        )}
      </AnimatePresence>

      {/* ── Top stepper ─────────────────────────────────────────── */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => (step === 2 ? setStep(1) : window.history.back())}
            className="flex items-center text-gray-500 hover:text-black transition-colors group"
          >
            <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            <span className="hidden sm:inline font-medium">{step === 2 ? 'Back to review' : 'Back'}</span>
          </button>

          <div className="flex items-center gap-3 sm:gap-6">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center">
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                    step >= s ? 'bg-black text-white shadow-md shadow-gray-300' : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {step > s ? <CheckCircle2 size={16} /> : s}
                </span>
                <span
                  className={`hidden sm:inline ml-2 text-sm font-bold uppercase tracking-wider transition-colors ${
                    step >= s ? 'text-black' : 'text-gray-400'
                  }`}
                >
                  {s === 1 ? 'Review' : 'Payment'}
                </span>
                {s === 1 && (
                  <span className={`hidden sm:block mx-4 w-10 h-0.5 rounded-full ${step > 1 ? 'bg-black' : 'bg-gray-200'}`} />
                )}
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
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
        >
          {/* ── LEFT COLUMN (~66%) ───────────────────────────────── */}
          <div className="lg:col-span-8 space-y-6">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="review"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  className="space-y-6"
                >
                  {/* 1. Product Details Card */}
                  <section className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                    <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between">
                      <h2 className="text-base sm:text-lg font-black text-gray-900">Product Details</h2>
                      <span className="text-[11px] font-bold text-gray-400 bg-gray-50 px-2.5 py-1 rounded-md">
                        {checkoutItems.length} Item{checkoutItems.length !== 1 ? 's' : ''}
                      </span>
                    </div>

                    {/* Delivery date banner */}
                    <div className="mx-5 sm:mx-7 mt-5 flex items-center gap-2.5 rounded-xl bg-green-50 border border-green-100 px-4 py-3">
                      <Truck size={18} className="text-green-600 shrink-0" />
                      <p className="text-sm font-bold text-green-700">
                        Delivery by <span className="font-black">{deliveryDate}</span>
                      </p>
                      <span className="ml-auto text-[10px] font-black uppercase tracking-wider text-green-600 bg-white border border-green-200 px-2 py-1 rounded-full shrink-0">
                        Standard
                      </span>
                    </div>

                    <div className="p-5 sm:p-7 space-y-5">
                      {checkoutItems.map((item, idx) => (
                        <motion.div
                          key={`${item.productId}-${idx}`}
                          variants={itemVariants}
                          className="flex gap-4 group"
                        >
                          <div className="relative w-20 h-24 sm:w-24 sm:h-28 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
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
                            <h3 className="font-bold text-sm line-clamp-2 text-gray-900">{item.title}</h3>
                            <p className="text-gray-500 text-xs mt-1.5">
                              Size: {item.selectedSize} | Color: {item.selectedColor} | Qty: {item.quantity}
                            </p>
                            <div className="flex items-baseline gap-2 mt-2.5">
                              <span className="font-black text-gray-900">₹{item.price * item.quantity}</span>
                              <span className="text-xs text-gray-400 line-through">
                                ₹{Math.round(item.price * 1.25) * item.quantity}
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </section>

                  {/* 2. Delivery Address Card */}
                  <section className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                    <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <MapPin size={18} className="text-orange-600" />
                        <h2 className="text-base sm:text-lg font-black text-gray-900">Delivery Address</h2>
                      </div>
                      {showAddressForm && isAddressComplete && (
                        <button
                          onClick={handleDoneAddress}
                          className="text-xs font-black uppercase tracking-widest text-orange-600 hover:text-orange-700 transition-colors"
                        >
                          Done
                        </button>
                      )}
                    </div>

                    <div className="p-5 sm:p-7">
                      {showAddressForm ? (
                        <AddressForm
                          ref={addressFormRef}
                          initialValues={prefill}
                          onChange={setAddressValues}
                          showSubmit={false}
                          showHeader={false}
                          showSaveCheckbox
                          showIsDefaultCheckbox
                        />
                      ) : (
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-black text-gray-900 text-base">{addressValues.fullName}</h3>
                              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-gray-900 text-white">
                                {addressValues.addressType === 'home' ? 'Home' : 'Work / Office'}
                              </span>
                              {addressValues.isDefault && (
                                <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-semibold text-gray-500 mt-1.5">
                              {addressValues.phone}
                              {addressValues.altPhone && (
                                <span className="font-medium text-gray-400"> · Alt: {addressValues.altPhone}</span>
                              )}
                            </p>
                            <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                              {[
                                addressValues.addressLine,
                                addressValues.locality,
                                addressValues.landmark && `Near ${addressValues.landmark}`,
                              ]
                                .filter(Boolean)
                                .join(', ')}
                            </p>
                            <p className="text-sm text-gray-600">
                              {addressValues.city}, {addressValues.state} — {addressValues.pincode}
                            </p>
                          </div>
                          <button
                            onClick={() => setEditingAddress(true)}
                            className="shrink-0 inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-orange-600 hover:text-orange-700 border border-orange-200 hover:border-orange-400 rounded-xl px-3.5 py-2 transition-all bg-orange-50/60 hover:bg-orange-50"
                          >
                            <Pencil size={13} />
                            Change
                          </button>
                        </div>
                      )}
                    </div>
                  </section>
                </motion.div>
              ) : (
                <motion.div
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
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── RIGHT COLUMN (~34%) ──────────────────────────────── */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 space-y-5">
              {/* 1. Price Details Card */}
              <section className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h2 className="text-base sm:text-lg font-black text-gray-900">Price Details</h2>
                </div>
                <div className="p-6 space-y-3.5 text-sm">
                  <div className="flex justify-between text-gray-500">
                    <span>Product Price</span>
                    <span className="text-gray-900 font-medium">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Delivery Charges</span>
                    <span className="text-gray-900 font-medium">₹{shipping}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>Total Discounts</span>
                    <span className="text-pink-600 font-bold">− ₹{discount}</span>
                  </div>
                  <div className="flex justify-between items-end pt-4 border-t border-gray-100">
                    <div>
                      <span className="text-gray-500 text-xs block mb-1 font-medium">Order Total</span>
                      <span className="text-2xl font-black text-gray-900">₹{total}</span>
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">
                      Inclusive of<br />all taxes
                    </span>
                  </div>
                </div>
              </section>

              {/* 2. Continue Button */}
              <button
                type="button"
                disabled={processing || checkoutItems.length === 0}
                onClick={handleContinuePayment}
                className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-5 rounded-2xl font-black text-base transition-all shadow-xl shadow-pink-900/20 active:scale-[0.98] flex items-center justify-center group"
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

              {/* 3. Safety / Trust Badge */}
              <div className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50">
                  <Lock size={18} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-black text-gray-900 flex items-center gap-1.5">
                    100% Secure Payments
                    <ShieldCheck size={14} className="text-green-600" />
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Your details are encrypted &amp; protected. UPI, cards &amp; net banking supported.
                  </p>
                </div>
              </div>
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
