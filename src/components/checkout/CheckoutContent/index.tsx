"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  Truck,
  Lock,
  Pencil,
  Plus,
  Home,
  Building2,
  Check,
  ShoppingBag,
  Sparkles,
  RotateCcw,
  BadgeCheck,
  Receipt,
  ArrowRight,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/ui/ToastProvider';
import PaymentMethodSelector from '@/components/checkout/PaymentMethodSelector';
import OrderPlacedSuccess from '@/components/checkout/OrderPlacedSuccess';
import { getStoredUser, notifyCartChange } from '@/lib/auth';
import { getProfile } from '@/lib/api';
import {
  checkDeliveryServiceability,
  fetchPublicDeliveryConfig,
  formatDeliveryDateLabel,
  type DeliveryCheckResult,
  type PublicDeliveryConfig,
} from '@/lib/delivery';
import {
  createOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
  loadRazorpayScript,
} from '@/lib/orders';
import type { Order, OrderAddress, OrderProduct, PaymentMethod } from '@/types/order';
import type { AddressFormValues, SavedAddress } from '@/types/address';
import {
  fetchUserAddresses,
  saveAddressToBackend,
  updateAddressInBackend,
  deleteAddressFromBackend,
  setDefaultAddressInBackend,
  getSavedAddresses,
} from '@/lib/addressBook';
import AddressSelectModal from '@/components/checkout/AddressSelectModal';

const containerVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

type CheckoutLineItem = {
  productId: number;
  variantId?: number;
  title: string;
  image: string;
  price: number;
  mrp?: number | null;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  cartItemId?: number;
  isFreeDelivery?: boolean;
  shippingClass?: string;
};

export default function CheckoutContent() {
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
  const [capturedPaymentIssue, setCapturedPaymentIssue] = useState<{
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    error: string;
  } | null>(null);

  const [formData, setFormData] = useState({ email: '' });

  // ── Address State Machine ──────────────────────────────────────────
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [addressModalMode, setAddressModalMode] = useState<'select' | 'add' | 'edit'>('select');
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [deliveryCheck, setDeliveryCheck] = useState<DeliveryCheckResult | null>(null);
  const [checkingDelivery, setCheckingDelivery] = useState(false);
  const [publicConfig, setPublicConfig] = useState<PublicDeliveryConfig | null>(null);

  useEffect(() => {
    let alive = true;
    fetchPublicDeliveryConfig().then((cfg) => {
      if (alive && cfg) setPublicConfig(cfg);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Fallback estimated delivery date (replaced by live backend engine when address resolves)
  const fallbackDeliveryDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  }, []);

  // Selected address helper
  const selectedAddress = useMemo(() => {
    if (!addresses.length) return null;
    if (selectedAddressId) {
      const match = addresses.find((a) => a.id === selectedAddressId);
      if (match) return match;
    }
    const def = addresses.find((a) => a.isDefault);
    return def || addresses[0];
  }, [addresses, selectedAddressId]);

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

    // Fetch user addresses from DB
    setLoadingAddresses(true);
    fetchUserAddresses(user?.id)
      .then((list) => {
        setAddresses(list);
        if (list.length > 0) {
          const defaultItem = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(defaultItem.id);
        }
      })
      .catch((err) => {
        console.error('Failed to load addresses:', err);
        const local = getSavedAddresses();
        setAddresses(local);
        if (local.length > 0) setSelectedAddressId(local[0].id);
      })
      .finally(() => {
        setLoadingAddresses(false);
      });

    getProfile(user.email)
      .then((res) => {
        if (res.success && res.data) {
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
      const mrpParam = searchParams.get('mrp');
      const parsedMrp = mrpParam && !isNaN(parseFloat(mrpParam)) ? parseFloat(mrpParam) : null;
      const parsedPrice = parseFloat(searchParams.get('price') || '0');
      const freeParam = searchParams.get('freeDelivery');
      const shipClassParam = searchParams.get('shippingClass') || undefined;
      const initialFree =
        freeParam === '1' ||
        freeParam === 'true' ||
        (shipClassParam || '').toLowerCase() === 'free shipping';

      // eslint-disable-next-line react-hooks/set-state-in-effect -- direct buy parse on mount
      setDirectOrder([
        {
          productId: parseInt(productId, 10),
          variantId: searchParams.get('variantId') ? parseInt(searchParams.get('variantId')!, 10) : undefined,
          title: searchParams.get('name') || 'Product',
          price: parsedPrice,
          mrp: parsedMrp,
          image: img && img !== 'null' ? img : '',
          quantity: parseInt(searchParams.get('quantity') || '1', 10),
          selectedSize: searchParams.get('size') || 'N/A',
          selectedColor: searchParams.get('color') || 'Default',
          isFreeDelivery: initialFree,
          shippingClass: shipClassParam,
        },
      ]);

      // Hydrate MRP and delivery metadata from backend if missing in URL params
      if (!parsedMrp || !freeParam || !shipClassParam) {
        fetch(`/api/backend/products/${productId}`)
          .then((res) => res.json())
          .then((res) => {
            if (res.success && res.data) {
              const adminMrp = res.data.mrp != null ? Number(res.data.mrp) : null;
              const apiShipClass = res.data.shipping?.shippingClass || res.data.shippingClass;
              const apiFreeDelivery = Boolean(
                res.data.isFreeDelivery ||
                res.data.shipping?.isFreeDelivery ||
                (apiShipClass || '').toLowerCase() === 'free shipping'
              );
              setDirectOrder((prev) =>
                prev
                  ? prev.map((item) => ({
                      ...item,
                      mrp: item.mrp || adminMrp,
                      isFreeDelivery: item.isFreeDelivery || apiFreeDelivery,
                      shippingClass: item.shippingClass || apiShipClass,
                    }))
                  : prev
              );
            }
          })
          .catch((err) => console.error('Failed to fetch product metadata for checkout:', err));
      }
    }
  }, [searchParams]);

  const checkoutItems: CheckoutLineItem[] = useMemo(() => {
    if (directOrder) return directOrder;
    return cartItems.map((item) => {
      const p = item.product;
      const v = item.variant;
      const data = item.product_data as Record<string, unknown> | null | undefined;
      const rawP = p as unknown as Record<string, unknown> | undefined;
      const price = Number(
        v?.price ??
        rawP?.selling_price ??
        rawP?.sellingPrice ??
        p?.price ??
        data?.price ??
        0
      );
      const mrp =
        (v?.mrp != null && Number(v.mrp) > 0 ? Number(v.mrp) : null) ??
        (p?.mrp != null && Number(p.mrp) > 0 ? Number(p.mrp) : null) ??
        (rawP?.original_price != null ? Number(rawP.original_price) : null) ??
        (data?.mrp != null && Number(data.mrp) > 0 ? Number(data.mrp) : null) ??
        (data?.originalPrice != null && Number(data.originalPrice) > 0 ? Number(data.originalPrice) : null) ??
        null;

      const size =
        (item as any)?.size ||
        (item as any)?.selectedSize ||
        (item as any)?.selected_size ||
        (v as any)?.selectedSize ||
        (v as any)?.size ||
        (v?.attributes as any)?.Size ||
        (data?.selectedSize as string) ||
        (data?.size as string) ||
        '';

      const color =
        (item as any)?.color ||
        (item as any)?.selectedColor ||
        (item as any)?.selected_color ||
        (v as any)?.selectedColor ||
        (v as any)?.color ||
        (v?.attributes as any)?.Colour ||
        (v?.attributes as any)?.Color ||
        (data?.selectedColor as string) ||
        (data?.color as string) ||
        '';

      const rawShipClass =
        (rawP?.shipping as Record<string, unknown> | undefined)?.shippingClass ||
        rawP?.shippingClass ||
        (data?.shipping as Record<string, unknown> | undefined)?.shippingClass ||
        data?.shippingClass;
      const itemShipClass = typeof rawShipClass === 'string' ? rawShipClass : undefined;
      const itemFreeDelivery = Boolean(
        rawP?.isFreeDelivery ||
        (rawP?.shipping as Record<string, unknown> | undefined)?.isFreeDelivery ||
        data?.isFreeDelivery ||
        (data?.shipping as Record<string, unknown> | undefined)?.isFreeDelivery ||
        (itemShipClass || '').toLowerCase() === 'free shipping'
      );

      return {
        productId: item.product_id,
        variantId: item.variant_id || (data?.variantId as number),
        title: p?.name || (data?.name as string) || 'Product',
        image: (item as any)?.image || v?.image || p?.image || (data?.image as string) || '',
        price,
        mrp,
        quantity: item.quantity ?? 1,
        selectedSize: size || 'N/A',
        selectedColor: color || 'Default',
        cartItemId: item.id,
        isFreeDelivery: itemFreeDelivery,
        shippingClass: itemShipClass,
      };
    });
  }, [directOrder, cartItems]);

  // Selling price is the cart item price (already discounted from MRP at product level).
  const subtotal = checkoutItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // Total MRP (sum of admin's MRP for each item × quantity)
  const totalMrp = checkoutItems.reduce((acc, item) => {
    const itemMrp = item.mrp && item.mrp > item.price ? item.mrp : item.price;
    return acc + itemMrp * item.quantity;
  }, 0);

  // Discount on MRP = Total MRP - Subtotal (Selling Price)
  const discountOnMrp = Math.max(0, totalMrp - subtotal);

  // Respect product-level Free Delivery / Express override; otherwise single non-free item costs ₹50 & >1 item is FREE (₹0)
  const totalQuantity = checkoutItems.reduce((acc, item) => acc + (item.quantity ?? 1), 0);
  const hasFreeDeliveryItem = checkoutItems.some(
    (item) => item.isFreeDelivery || (item.shippingClass || '').toLowerCase() === 'free shipping'
  );
  const hasExpressItem = checkoutItems.some(
    (item) => (item.shippingClass || '').toLowerCase() === 'express'
  );
  const effectiveExpress = deliveryCheck?.serviceable
    ? Boolean(deliveryCheck.isExpress)
    : hasExpressItem;
  const respectProdFree = Boolean(publicConfig?.respectProductFreeShipping);
  const baseShippingFee = Number(publicConfig?.baseShippingFee ?? 50);
  const minQtyFree = Number(publicConfig?.freeDeliveryMinQty ?? 2);
  const minOrdFree = Number(publicConfig?.freeDeliveryMinOrder ?? 0);
  const qualifiesFallbackFree =
    totalQuantity === 0 ||
    (minQtyFree > 0 && totalQuantity >= minQtyFree) ||
    (minOrdFree > 0 && subtotal >= minOrdFree) ||
    (respectProdFree && hasFreeDeliveryItem);
  const fallbackShipping = qualifiesFallbackFree ? 0 : baseShippingFee;
  const shipping = deliveryCheck ? Number(deliveryCheck.shippingFee || 0) : fallbackShipping;
  const deliveryDate = deliveryCheck?.estimatedDeliveryRange || fallbackDeliveryDate;
  const isLocationBlocked = Boolean(
    selectedAddress && !checkingDelivery && deliveryCheck && !deliveryCheck.serviceable
  );
  const codDisabled = Boolean(
    (publicConfig && !publicConfig.codEnabled) ||
    (deliveryCheck && !deliveryCheck.codAvailable)
  );
  const activeCodFee = Number(deliveryCheck?.codFee ?? publicConfig?.codFee ?? 0);
  const codFee = paymentMethod === 'cod' && !codDisabled ? activeCodFee : 0;
  const productIdsKey = checkoutItems.map((i) => Number(i.productId)).filter((n) => n > 0).join(',');

  useEffect(() => {
    if (!selectedAddress || checkoutItems.length === 0) {
      setDeliveryCheck(null);
      return;
    }
    let cancelled = false;
    setCheckingDelivery(true);
    checkDeliveryServiceability({
      pincode: selectedAddress.pincode,
      city: selectedAddress.city,
      state: selectedAddress.state,
      productIds: checkoutItems.map((i) => Number(i.productId)).filter((n) => n > 0),
      subtotal,
      totalQty: totalQuantity,
    })
      .then((res) => {
        if (!cancelled) {
          setDeliveryCheck(res);
          if (!res.codAvailable && paymentMethod === 'cod') {
            setPaymentMethod('razorpay');
          }
        }
      })
      .catch(() => {
        if (!cancelled) setDeliveryCheck(null);
      })
      .finally(() => {
        if (!cancelled) setCheckingDelivery(false);
      });
    return () => {
      cancelled = true;
    };
  }, [
    selectedAddress?.pincode,
    selectedAddress?.city,
    selectedAddress?.state,
    subtotal,
    totalQuantity,
    checkoutItems.length,
    productIdsKey,
  ]);

  // Coupon / order-level discount. Only subtract if a real coupon has been applied.
  // No hardcoded "Bag Discount" — that was double-counting the MRP discount.
  const couponDiscount = 0;

  // Final payable = selling price (subtotal) - coupon discount + delivery fee + optional COD fee
  const total = Math.max(0, subtotal - couponDiscount + shipping + codFee);

  const addressPayload = useCallback((): OrderAddress => {
    const user = getStoredUser();
    const addr = selectedAddress;
    const houseNo = addr?.houseNo || addr?.addressLine || '';
    const roadArea = addr?.roadArea || addr?.locality || '';
    const line1 = [houseNo, roadArea].filter(Boolean).join(', ');

    return {
      id: addr && !isNaN(Number(addr.id)) ? Number(addr.id) : 0,
      userId: user?.id || 0,
      addressLine1: line1 || 'Default Address',
      addressLine2: addr?.landmark?.trim() || undefined,
      city: addr?.city?.trim() || '',
      state: addr?.state?.trim() || '',
      pincode: addr?.pincode?.trim() || '',
      country: 'India',
      fullName: addr?.fullName?.trim() || user?.full_name || '',
      phone: addr?.phone?.trim() || user?.phone || '',
      label: addr?.addressType === 'work' ? 'Work' : 'Home',
      isDefault: Boolean(addr?.isDefault),
    };
  }, [selectedAddress]);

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
      cartItemId: item.cartItemId,
    })), [checkoutItems]);

  // Handler when user saves address from Modal/Form
  const handleSaveAddress = async (values: AddressFormValues, editAddressId?: string): Promise<boolean> => {
    const user = getStoredUser();
    if (!user) return false;

    setSavingAddress(true);
    try {
      if (editAddressId) {
        const updated = await updateAddressInBackend(editAddressId, values, user.id);
        if (updated) {
          setAddresses((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
          setSelectedAddressId(updated.id);
          showToast('Address updated successfully', 'success');
          setIsAddressModalOpen(false);
          setEditingAddress(null);
          return true;
        } else {
          showToast('Failed to update address', 'error');
          return false;
        }
      } else {
        const saved = await saveAddressToBackend(user.id, {
          ...values,
          isDefault: true,
        });
        if (saved) {
          setAddresses((prev) => [
            { ...saved, isDefault: true },
            ...prev.map((a) => ({ ...a, isDefault: false })),
          ]);
          setSelectedAddressId(saved.id);
          showToast('Address saved and set as default', 'success');
          setIsAddressModalOpen(false);
          setEditingAddress(null);
          return true;
        } else {
          showToast('Failed to save address', 'error');
          return false;
        }
      }
    } catch (err) {
      console.error('Error saving address:', err);
      showToast('Error saving address', 'error');
      return false;
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id: string): Promise<boolean> => {
    try {
      const ok = await deleteAddressFromBackend(id);
      if (ok) {
        setAddresses((prev) => {
          const next = prev.filter((a) => a.id !== id);
          if (selectedAddressId === id) {
            setSelectedAddressId(next[0]?.id || null);
          }
          return next;
        });
        showToast('Address deleted successfully', 'success');
        return true;
      } else {
        showToast('Failed to delete address', 'error');
        return false;
      }
    } catch {
      showToast('Error deleting address', 'error');
      return false;
    }
  };

  // When customer selects an address, automatically make it the default address
  const handleSelectAddress = async (id: string) => {
    setSelectedAddressId(id);
    setAddresses((prev) =>
      prev.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }))
    );
    setIsAddressModalOpen(false);

    const user = getStoredUser();
    if (user) {
      try {
        await setDefaultAddressInBackend(id, user.id);
        showToast('Selected address set as default', 'success');
      } catch (err) {
        console.error('Failed to update default address in backend:', err);
      }
    }
  };

  const validateAddress = () => {
    if (checkoutItems.length === 0) {
      showToast('Your cart is empty', 'error');
      return false;
    }
    if (addresses.length === 0) {
      setAddressModalMode('add');
      setIsAddressModalOpen(true);
      showToast('Please add a delivery address to proceed', 'error');
      return false;
    }
    if (!selectedAddress) {
      setAddressModalMode('select');
      setIsAddressModalOpen(true);
      showToast('Please select a delivery address', 'error');
      return false;
    }
    if (checkingDelivery) {
      showToast('Verifying delivery serviceability for your address...', 'info');
      return false;
    }
    if (deliveryCheck && !deliveryCheck.serviceable) {
      showToast(
        deliveryCheck.message || 'Delivery is not available for the selected address.',
        'error'
      );
      return false;
    }
    return true;
  };

  const clearCartAfterOrder = async () => {
    const user = getStoredUser();
    if (user && typeof window !== 'undefined') {
      try {
        localStorage.removeItem(`mababa_orders_cache_${user.id}`);
      } catch {
        // ignore storage cleanup errors
      }
    }
    if (directOrder) return;
    notifyCartChange();
    await refreshCart();
  };

  const placeOrder = async (opts: {
    paymentMethod: PaymentMethod;
    paymentStatus: 'pending' | 'paid';
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
  }) => {
    const user = getStoredUser();
    if (!user) throw new Error('Not logged in');

    const addr = selectedAddress;
    const finalAddressId = addr && !isNaN(Number(addr.id)) ? Number(addr.id) : undefined;

    const order = await createOrder({
      userId: user.id,
      addressId: finalAddressId,
      products: productsPayload(),
      address: addressPayload(),
      paymentMethod: opts.paymentMethod,
      paymentStatus: opts.paymentStatus,
      orderStatus: 'placed',
      totalAmount: total,
      razorpayOrderId: opts.razorpayOrderId,
      razorpayPaymentId: opts.razorpayPaymentId,
      razorpaySignature: opts.razorpaySignature,
      isDirectBuy: Boolean(directOrder),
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

      const razorpayOrder = await createRazorpayOrder(total, {
        addressId: selectedAddress && !isNaN(Number(selectedAddress.id)) ? Number(selectedAddress.id) : undefined,
        pincode: selectedAddress?.pincode,
        city: selectedAddress?.city,
        state: selectedAddress?.state,
        productIds: checkoutItems.map((i) => Number(i.productId)).filter((n) => n > 0),
        subtotal,
        totalQty: totalQuantity,
      });
      const user = getStoredUser();

      const rzp = new window.Razorpay({
        key: razorpayOrder.keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'MA BABA CLOTH STORE',
        description: `Order for ${checkoutItems.length} item(s)`,
        order_id: razorpayOrder.orderId,
        prefill: {
          name: selectedAddress?.fullName || user?.full_name || '',
          email: formData.email || user?.email || profileEmail,
          contact: selectedAddress?.phone || user?.phone || '',
        },
        theme: { color: '#f97316' },
        handler: async (response) => {
          try {
            await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } catch (verifyErr) {
            showToast(verifyErr instanceof Error ? verifyErr.message : 'Payment verification failed', 'error');
            setProcessing(false);
            return;
          }
          try {
            const order = await placeOrder({
              paymentMethod: 'razorpay',
              paymentStatus: 'paid',
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setCapturedPaymentIssue(null);
            setProcessing(false);
            showOrderSuccess(order, 'razorpay');
          } catch (orderErr) {
            const msg = orderErr instanceof Error ? orderErr.message : 'Order recording failed after payment';
            setCapturedPaymentIssue({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              error: msg,
            });
            showToast(msg, 'error');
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

      rzp.on('payment.failed', (resp) => {
        setProcessing(false);
        showToast(resp.error?.description || 'Payment failed', 'error');
      });

      rzp.open();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to initiate Razorpay', 'error');
      setProcessing(false);
    }
  };

  const handleContinuePayment = async () => {
    if (step === 1) {
      if (!validateAddress()) return;
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      await handlePlaceOrder();
    }
  };

  const handlePlaceOrder = async () => {
    if (!validateAddress()) return;
    if (paymentMethod === 'cod') {
      await handleCodOrder();
    } else {
      await handleRazorpayPayment();
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-orange-100 selection:text-orange-700 overflow-x-hidden">
      <AnimatePresence>
        {orderSuccess && (
          <OrderPlacedSuccess
            orderId={orderSuccess.order.id}
            totalAmount={Number(orderSuccess.order.totalAmount)}
            itemCount={checkoutItems.length}
            paymentMethod={orderSuccess.paymentMethod}
            customerName={selectedAddress?.fullName || undefined}
            estimatedDelivery={
              formatDeliveryDateLabel(orderSuccess.order.shipment, orderSuccess.order.createdAt)
            }
            deliveryLocation={
              [selectedAddress?.city, selectedAddress?.pincode].filter(Boolean).join(' — ') || undefined
            }
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAddressModalOpen && (
          <AddressSelectModal
            isOpen={isAddressModalOpen}
            onClose={() => {
              setIsAddressModalOpen(false);
              setEditingAddress(null);
            }}
            addresses={addresses}
            selectedAddressId={selectedAddress?.id || selectedAddressId}
            onSelectAddress={handleSelectAddress}
            onSaveAddress={handleSaveAddress}
            onDeleteAddress={handleDeleteAddress}
            initialMode={addressModalMode}
            initialEditAddress={editingAddress}
          />
        )}
      </AnimatePresence>

      {/* ── Top Header Bar (Ultra Clean & Premium) ──────────────────── */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.03)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Back button */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep(step - 1) : window.history.back())}
              className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900 px-3.5 py-2 rounded-xl hover:bg-slate-100/80 transition-all group"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span className="hidden sm:inline">{step > 1 ? 'Back to Order' : 'Back to Store'}</span>
            </button>
          </div>

          {/* Stepper */}
          <div className="flex items-center gap-3 sm:gap-6">
            {/* Step 1: Address & Order */}
            <div className="flex items-center gap-2.5">
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all duration-300 ${
                  step >= 1
                    ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/25 ring-4 ring-orange-500/10'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {step > 1 ? <Check size={14} strokeWidth={3} /> : '1'}
              </span>
              <div className="hidden sm:block text-left">
                <p className={`text-xs font-black tracking-wider uppercase ${step >= 1 ? 'text-slate-900' : 'text-slate-400'}`}>
                  Address & Order
                </p>
                <p className="text-[10px] text-slate-400 font-semibold">Review details</p>
              </div>
            </div>

            {/* Stepper Progress Line */}
            <div className="w-10 sm:w-16 h-1 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r from-orange-500 to-orange-600 transition-all duration-500 ${
                  step > 1 ? 'w-full' : 'w-0'
                }`}
              />
            </div>

            {/* Step 2: Payment */}
            <div className="flex items-center gap-2.5">
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all duration-300 ${
                  step >= 2
                    ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/25 ring-4 ring-orange-500/10'
                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                }`}
              >
                2
              </span>
              <div className="hidden sm:block text-left">
                <p className={`text-xs font-black tracking-wider uppercase ${step >= 2 ? 'text-slate-900' : 'text-slate-400'}`}>
                  Payment
                </p>
                <p className="text-[10px] text-slate-400 font-semibold">Secure checkout</p>
              </div>
            </div>
          </div>

          {/* Secure Checkout Pill */}
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50/90 border border-emerald-200/60 px-3.5 py-1.5 rounded-full shadow-xs">
            <Lock size={13} className="text-emerald-600" />
            <span className="hidden md:inline">100% Safe & Secure</span>
            <span className="md:hidden">Secure</span>
          </div>
        </div>
      </header>

      {/* ── Main Content Grid ──────────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {capturedPaymentIssue && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-black text-rose-900">
                Payment captured, but order could not be finalized
              </p>
              <p className="text-xs text-rose-800">
                {capturedPaymentIssue.error} · Save your Payment ID:{' '}
                <span className="font-mono font-bold select-all">{capturedPaymentIssue.razorpayPaymentId}</span>
              </p>
            </div>
            <button
              type="button"
              disabled={processing}
              onClick={async () => {
                setProcessing(true);
                try {
                  const order = await placeOrder({
                    paymentMethod: 'razorpay',
                    paymentStatus: 'paid',
                    razorpayOrderId: capturedPaymentIssue.razorpayOrderId,
                    razorpayPaymentId: capturedPaymentIssue.razorpayPaymentId,
                    razorpaySignature: capturedPaymentIssue.razorpaySignature,
                  });
                  setCapturedPaymentIssue(null);
                  showOrderSuccess(order, 'razorpay');
                } catch (err) {
                  showToast(err instanceof Error ? err.message : 'Retry failed', 'error');
                } finally {
                  setProcessing(false);
                }
              }}
              className="shrink-0 rounded-xl bg-rose-700 hover:bg-rose-800 text-white px-4 py-2.5 text-xs font-bold transition"
            >
              Retry Save Order
            </button>
          </div>
        )}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start"
        >
          {/* Left Column (Main Form & Review) */}
          <div className="space-y-5">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="review"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  className="space-y-6"
                >
                  {/* 1. Deliver to Card (Compact Flipkart Style) */}
                  <section className="bg-white rounded-xl border border-slate-200/90 shadow-sm p-4 sm:p-5 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                            Deliver to:
                          </span>
                        </div>

                        {loadingAddresses ? (
                          <div className="py-2 flex items-center gap-2 text-slate-400 text-xs">
                            <Loader2 size={14} className="animate-spin text-orange-600" />
                            <span>Loading address...</span>
                          </div>
                        ) : selectedAddress ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-900 text-sm tracking-wide uppercase">
                                {selectedAddress.fullName}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                {selectedAddress.addressType === 'work' || selectedAddress.addressType === 'office'
                                  ? 'WORK'
                                  : 'HOME'}
                              </span>
                              {selectedAddress.isDefault && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  DEFAULT
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {[
                                selectedAddress.houseNo || selectedAddress.addressLine,
                                selectedAddress.roadArea || selectedAddress.locality,
                                selectedAddress.landmark && `Near ${selectedAddress.landmark}`,
                                selectedAddress.city,
                                selectedAddress.state
                                  ? `${selectedAddress.state} ${selectedAddress.pincode}`
                                  : selectedAddress.pincode,
                              ]
                                .filter(Boolean)
                                .join(', ')}
                            </p>
                            <p className="text-xs font-semibold text-slate-800">
                              {selectedAddress.phone}
                              {selectedAddress.altPhone && (
                                <span className="text-slate-400 font-normal ml-2">
                                  · Alt: {selectedAddress.altPhone}
                                </span>
                              )}
                            </p>
                            {isLocationBlocked && (
                              <div className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 flex items-start gap-2 text-xs text-rose-800 font-semibold">
                                <AlertTriangle size={15} className="shrink-0 text-rose-600 mt-0.5" />
                                <div>
                                  <p>{deliveryCheck?.message || 'Delivery is currently unavailable at this location.'}</p>
                                  <p className="text-[11px] font-medium mt-0.5 text-rose-700">
                                    Please click Change to select or add a serviceable delivery address.
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="py-1">
                            <p className="text-xs text-slate-600 font-medium">
                              No delivery address found. Please add an address to continue.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Change / Add Button */}
                      <div className="shrink-0">
                        {selectedAddress ? (
                          <button
                            type="button"
                            onClick={() => {
                              setAddressModalMode('select');
                              setEditingAddress(null);
                              setIsAddressModalOpen(true);
                            }}
                            className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-white hover:bg-blue-50 border border-blue-600 px-4 py-1.5 rounded-lg transition-all shadow-xs"
                          >
                            Change
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setAddressModalMode('add');
                              setEditingAddress(null);
                              setIsAddressModalOpen(true);
                            }}
                            className="text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 px-3.5 py-1.5 rounded-lg transition-all shadow-sm flex items-center gap-1.5"
                          >
                            <Plus size={14} />
                            Add Address
                          </button>
                        )}
                      </div>
                    </div>
                  </section>

                  {/* 2. Order Summary Card — SECOND */}
                  <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.04)] overflow-hidden transition-all hover:shadow-[0_6px_28px_-4px_rgba(0,0,0,0.06)]">
                    {/* Card Header */}
                    <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50/80 via-white to-white">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                          <ShoppingBag size={17} />
                        </div>
                        <div>
                          <h2 className="text-base font-black text-slate-900 tracking-tight">Order Summary</h2>
                          <p className="text-xs text-slate-400">Review items in your order</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full border border-slate-200/60">
                        {checkoutItems.length} {checkoutItems.length === 1 ? 'Item' : 'Items'}
                      </span>
                    </div>

                    {/* Delivery Date Banner */}
                    <div
                      className={`mx-6 mt-5 flex items-center gap-3 rounded-xl border px-4.5 py-3 ${
                        effectiveExpress
                          ? 'bg-gradient-to-r from-amber-50/90 to-orange-50/50 border-amber-200'
                          : 'bg-gradient-to-r from-emerald-50/90 to-teal-50/50 border-emerald-100'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          effectiveExpress
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100/80 text-emerald-700'
                        }`}
                      >
                        {effectiveExpress ? <Zap size={17} /> : <Truck size={17} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-emerald-950">
                          Estimated Delivery by{' '}
                          <span className="font-black underline decoration-emerald-300 decoration-2 underline-offset-2">
                            {deliveryDate}
                          </span>
                        </p>
                        <p
                          className={`text-[11px] font-medium ${
                            effectiveExpress ? 'text-amber-800' : 'text-emerald-700'
                          }`}
                        >
                          {effectiveExpress
                            ? 'Express 24h priority dispatch · Tracked courier'
                            : shipping === 0
                              ? 'Free standard shipping · Dispatched in 24 hours'
                              : `Standard shipping (₹${shipping}) · Dispatched in 24 hours`}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider bg-white shadow-xs border px-2.5 py-1 rounded-full shrink-0 ${
                          effectiveExpress
                            ? 'text-amber-800 border-amber-200'
                            : 'text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {effectiveExpress ? 'EXPRESS DISPATCH' : shipping === 0 ? 'FREE DELIVERY' : 'STANDARD'}
                      </span>
                    </div>

                    {/* Product Items List */}
                    <div className="p-6 space-y-4 divide-y divide-slate-100">
                      {checkoutItems.map((item, idx) => {
                        const itemMrp = item.mrp && item.mrp > item.price ? item.mrp : item.price;
                        const itemDiscount = itemMrp - item.price;
                        const itemDiscountPct = itemMrp > 0 && itemDiscount > 0 ? Math.round((itemDiscount / itemMrp) * 100) : 0;
                        return (
                          <motion.div
                            key={`${item.productId}-${idx}`}
                            variants={itemVariants}
                            className={`flex gap-4 group ${idx > 0 ? 'pt-4' : ''}`}
                          >
                            <div className="relative w-20 h-24 sm:w-24 sm:h-28 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100 shadow-sm">
                              {item.image ? (
                                <Image
                                  src={item.image}
                                  alt={item.title}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-slate-100 text-[10px] text-slate-400">
                                  No image
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                              <div>
                                <h3 className="font-bold text-slate-900 text-sm sm:text-base line-clamp-1 group-hover:text-orange-600 transition-colors">
                                  {item.title}
                                </h3>
                                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                  {item.selectedColor && item.selectedColor !== 'Default' && (
                                    <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md font-semibold">
                                      Color: <span className="text-slate-900 font-bold capitalize">{item.selectedColor}</span>
                                    </span>
                                  )}
                                  {item.selectedSize && item.selectedSize !== 'N/A' && (
                                    <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md font-semibold">
                                      Size: <span className="text-slate-900 font-bold">{item.selectedSize}</span>
                                    </span>
                                  )}
                                  <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-md font-semibold">
                                    Qty: <span className="text-slate-900 font-bold">{item.quantity}</span>
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-baseline gap-2.5 mt-2">
                                <span className="text-lg font-black text-slate-900">
                                  ₹{item.price * item.quantity}
                                </span>
                                {itemDiscount > 0 && (
                                  <span className="text-xs text-slate-400 line-through font-medium">
                                    ₹{itemMrp * item.quantity}
                                  </span>
                                )}
                                {itemDiscountPct > 0 && (
                                  <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                    {itemDiscountPct}% OFF
                                  </span>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </section>
                </motion.div>
              ) : (
                /* Step 2: Payment Step */
                <motion.div
                  key="payment"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.04)] p-6 sm:p-10"
                >
                  <PaymentMethodSelector
                    selected={paymentMethod}
                    onSelect={setPaymentMethod}
                    disabled={processing}
                    codDisabled={codDisabled}
                    codDisabledReason={deliveryCheck?.codUnavailableReason}
                    codFee={activeCodFee}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Right Column: Price Details & Continue ───────────────── */}
          <div>
            <div className="sticky top-24 space-y-4">
              {/* Price Details Card */}
              <section className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50/80 via-white to-white">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
                      <Receipt size={16} />
                    </div>
                    <h2 className="text-base font-black text-slate-900 tracking-tight">Price Details</h2>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {checkoutItems.length} {checkoutItems.length === 1 ? 'Item' : 'Items'}
                  </span>
                </div>

                <div className="p-6 space-y-4 text-sm">
                  {/* ── Price Details (Flipkart-style logic, Ma Baba styling) ── */}
                  {checkoutItems.length > 0 && (
                    <>
                      {/* 1. Total MRP (sum of each item's admin MRP × qty) */}
                      <div className="flex justify-between items-center text-slate-600 font-medium">
                        <span>Total MRP</span>
                        <span className="text-slate-900 font-bold">₹{totalMrp}</span>
                      </div>

                      {/* 2. Discount on MRP (Total MRP - Selling Price) */}
                      {discountOnMrp > 0 && (
                        <div className="flex justify-between items-center text-slate-600 font-medium">
                          <span>Discount on MRP</span>
                          <span className="text-emerald-600 font-bold">− ₹{discountOnMrp}</span>
                        </div>
                      )}

                      {/* 3. Selling Price (subtotal after MRP discount) */}
                      <div className="flex justify-between items-center text-slate-600 font-medium">
                        <span>Selling Price</span>
                        <span className="text-slate-900 font-bold">₹{subtotal}</span>
                      </div>

                      {/* 4. Coupon Discount (only if a real coupon/order discount is applied) */}
                      {couponDiscount > 0 && (
                        <div className="flex justify-between items-center text-slate-600 font-medium">
                          <span>Coupon Discount</span>
                          <span className="text-emerald-600 font-bold">− ₹{couponDiscount}</span>
                        </div>
                      )}

                      {/* 5. Delivery Fee */}
                      <div className="flex justify-between items-center text-slate-600 font-medium">
                        <span>Delivery Fee</span>
                        {shipping === 0 ? (
                          <div className="flex items-center gap-1.5">
                            {baseShippingFee > 0 && (
                              <span className="line-through text-xs text-slate-400">₹{baseShippingFee}</span>
                            )}
                            <span className="text-emerald-600 font-black text-xs bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                              FREE
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-900 font-bold">₹{shipping}</span>
                        )}
                      </div>

                      {codFee > 0 && (
                        <div className="flex justify-between items-center text-slate-600 font-medium">
                          <span>COD Handling Fee</span>
                          <span className="text-slate-900 font-bold">₹{codFee}</span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Total Pay Divider */}
                  <div className="pt-4 border-t border-dashed border-slate-200 flex justify-between items-end">
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                        Total Payable
                      </span>
                      <span className="text-3xl font-black text-slate-900 tracking-tight">₹{total}</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 text-right uppercase tracking-wider leading-tight">
                      Inclusive of<br />all taxes
                    </span>
                  </div>

                  {/* Savings Banner — only show when a real coupon discount is applied */}
                  {couponDiscount > 0 && (
                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100/90 rounded-xl p-3.5 flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Sparkles size={15} />
                      </div>
                      <p className="text-xs font-bold text-emerald-800">
                        You are saving <span className="font-black text-emerald-950">₹{couponDiscount}</span> with coupon!
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* Continue Button */}
              <button
                type="button"
                disabled={processing || checkoutItems.length === 0 || isLocationBlocked || checkingDelivery}
                onClick={handleContinuePayment}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-4.5 rounded-2xl font-black text-base transition-all shadow-xl shadow-orange-500/25 active:scale-[0.98] flex items-center justify-center gap-2 group relative overflow-hidden"
              >
                {processing ? (
                  <>
                    <Loader2 size={22} className="animate-spin mr-2" />
                    Processing...
                  </>
                ) : checkingDelivery ? (
                  <>
                    <Loader2 size={18} className="animate-spin mr-1" />
                    Checking Delivery Availability...
                  </>
                ) : isLocationBlocked ? (
                  'DELIVERY UNAVAILABLE AT THIS LOCATION'
                ) : step === 1 ? (
                  <>
                    <span>CONTINUE TO PAYMENT</span>
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </>
                ) : paymentMethod === 'cod' ? (
                  'PLACE ORDER (COD)'
                ) : (
                  'CONTINUE PAYMENT'
                )}
              </button>

              {/* Guarantees / Safety Badge */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-4.5 space-y-3.5 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <ShieldCheck size={18} />
                  </div>
                  <div className="text-xs">
                    <p className="font-black text-slate-900">100% Safe & Secure Payments</p>
                    <p className="text-slate-400 font-medium">Encrypted SSL checkout experience</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2.5 border-t border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <RotateCcw size={17} />
                  </div>
                  <div className="text-xs">
                    <p className="font-black text-slate-900">7 Days Easy Return & Exchange</p>
                    <p className="text-slate-400 font-medium">Hassle-free doorstep pickup</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2.5 border-t border-slate-100">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <BadgeCheck size={18} />
                  </div>
                  <div className="text-xs">
                    <p className="font-black text-slate-900">100% Authentic Products</p>
                    <p className="text-slate-400 font-medium">Direct from authorized makers</p>
                  </div>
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
