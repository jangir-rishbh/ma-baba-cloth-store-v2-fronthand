"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  ShoppingBag, 
  ArrowRight, 
  User, 
  ShieldCheck, 
  Truck, 
  ArrowLeft 
} from "lucide-react";
import CartItemCard from "@/components/cart/CartItemCard";
import { getStoredUser, notifyCartChange } from "@/lib/auth";
import { getCart, removeFromCart, updateCartQuantity, CartItem } from "@/lib/api";

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchCart = async (userId: string) => {
    try {
      const res = await getCart(userId);
      if (res.success && res.data) {
        setCartItems(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch cart:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setIsLoggedIn(true);
      fetchCart(user.id);
    } else {
      setIsLoggedIn(false);
      setLoading(false);
    }
  }, []);

  const handleRemove = async (id: number) => {
    try {
      const res = await removeFromCart(id);
      if (res.success) {
        setCartItems(cartItems.filter((item) => item.id !== id));
        notifyCartChange();
      }
    } catch (error) {
      console.error("Failed to remove item:", error);
    }
  };

  const handleUpdateQuantity = async (id: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      const res = await updateCartQuantity(id, newQuantity);
      if (res.success) {
        setCartItems(
          cartItems.map((item) =>
            item.id === id ? { ...item, quantity: newQuantity } : item
          )
        );
        notifyCartChange();
      }
    } catch (error) {
      console.error("Failed to update quantity:", error);
    }
  };

  const subtotal = cartItems.reduce(
    (acc, item) => acc + (item.product?.price || 0) * (item.quantity ?? 1),
    0
  );
  const shipping = 0; // Free shipping
  const total = subtotal + shipping;

  const [visibleCount, setVisibleCount] = useState(10);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 500
      ) {
        setVisibleCount((prev) => prev + 5);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const visibleItems = cartItems.slice(0, visibleCount);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcfcfc] flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-orange-600 rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 font-medium animate-pulse">Loading your cart...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#fcfcfc] px-4 py-16 flex items-center justify-center">
        <div className="max-w-md w-full text-center">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-gray-100/50 border border-gray-100">
            <div className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-8">
              <User className="w-12 h-12 text-orange-600" />
            </div>
            <h1 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Your Cart Awaits</h1>
            <p className="text-gray-500 mb-10 leading-relaxed text-lg">
              Sign in to sync your bag across devices and checkout faster.
            </p>
            <div className="flex flex-col gap-4">
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-3 bg-gray-900 text-white px-10 py-5 rounded-2xl font-bold hover:bg-orange-600 transition-all duration-300 shadow-lg shadow-gray-200 active:scale-95"
              >
                Sign In Now
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 bg-transparent text-gray-500 hover:text-gray-900 px-8 py-3 rounded-2xl font-bold transition-all duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc] pb-24">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="p-2 hover:bg-gray-50 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6 text-gray-900" />
            </Link>
            <div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Shopping Bag</h1>
              <p className="text-sm text-gray-500 font-medium">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} ready to ship</p>
            </div>
          </div>
          <ShieldCheck className="w-8 h-8 text-green-500" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {cartItems.length === 0 ? (
          <div className="bg-white p-20 rounded-[3rem] shadow-sm border border-gray-100 text-center max-w-2xl mx-auto">
            <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 relative">
              <ShoppingBag className="w-16 h-16 text-gray-200" />
              <div className="absolute -top-1 -right-1 w-8 h-8 bg-orange-500 rounded-full border-4 border-white animate-bounce"></div>
            </div>
            <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Your bag is empty</h2>
            <p className="text-gray-500 mb-10 text-lg leading-relaxed">
              Looks like you haven't added anything to your cart yet. Discover something new today.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-3 bg-gray-900 text-white px-12 py-5 rounded-[2rem] font-bold hover:bg-orange-600 transition-all duration-300 shadow-xl shadow-gray-200 active:scale-95"
            >
              Start Shopping
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="flex flex-col gap-3">
                {visibleItems.map((item) => (
                  <CartItemCard
                    key={item.id}
                    item={item}
                    onRemove={handleRemove}
                    onUpdateQuantity={handleUpdateQuantity}
                  />
                ))}
                
                {visibleCount < cartItems.length && (
                  <div className="py-8 text-center">
                    <div className="inline-block w-8 h-8 border-4 border-gray-100 border-t-orange-600 rounded-full animate-spin"></div>
                    <p className="text-gray-400 text-sm mt-2 font-medium">Loading more items...</p>
                  </div>
                )}
              </div>

              {/* Secure Payment Badge */}
              <div className="bg-green-50/50 border border-green-100 p-6 rounded-3xl flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-green-900">100% Secure Checkout</h4>
                  <p className="text-sm text-green-700">Your transaction is encrypted and safe.</p>
                </div>
              </div>
            </div>

            {/* Sidebar Summary */}
            <div className="lg:col-span-4 lg:sticky lg:top-32">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-gray-100 border border-gray-100">
                <h2 className="text-2xl font-black text-gray-900 mb-8 tracking-tight">Order Summary</h2>
                
                <div className="space-y-6 mb-8">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 font-medium">Subtotal</span>
                    <span className="font-bold text-gray-900">₹{subtotal}</span>
                  </div>
                  
                  <div className="flex justify-between items-center pb-6 border-b border-gray-50">
                    <div className="flex items-center gap-2 text-gray-500 font-medium">
                      <span>Shipping</span>
                      <Truck className="w-4 h-4" />
                    </div>
                    <span className="text-green-600 font-black uppercase text-xs tracking-widest">Free</span>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-3xl font-black text-gray-900 tracking-tight">₹{total}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <Link 
                    href="/checkout"
                    className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-orange-600 transition-all duration-300 shadow-xl shadow-gray-200 flex items-center justify-center gap-3 active:scale-[0.98]"
                  >
                    Proceed to Checkout
                    <ArrowRight className="w-6 h-6" />
                  </Link>
                  
                  <Link 
                    href="/"
                    className="w-full bg-transparent text-gray-400 py-3 rounded-2xl font-bold text-sm hover:text-gray-900 transition-all flex items-center justify-center gap-2"
                  >
                    Continue Shopping
                  </Link>
                </div>

                {/* Offer */}
                <div className="mt-8 pt-8 border-t border-gray-50">
                  <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100/50">
                    <p className="text-xs text-orange-800 font-medium text-center">
                      Enjoy <span className="font-black">FREE SHIPPING</span> on all orders today! 🚚
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
