"use client";

import { useEffect, useState, useCallback } from "react";
import { ShoppingCart, Search, User, Heart, LogOut, X } from "lucide-react";
import Link from "next/link";
import CategoryBar from "@/components/home/CategoryBar";
import { getStoredUser, clearAuth } from "@/lib/auth";
import { logout, getCart } from "@/lib/api";
import { useRouter } from "next/navigation";

const Header = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const router = useRouter();

  const fetchCartCount = useCallback(async () => {
    const user = getStoredUser();
    if (user) {
      try {
        const res = await getCart(user.id);
        if (res.success && res.data) {
          const totalItems = res.data.reduce((acc, item) => acc + (item.quantity ?? 1), 0);
          setCartCount(totalItems);
        }
      } catch (error) {
        console.error("Failed to fetch cart count:", error);
      }
    } else {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    const sync = () => {
      setIsLoggedIn(!!getStoredUser());
      fetchCartCount();
    };

    sync();

    window.addEventListener("auth-change", sync);
    window.addEventListener("cart-change", fetchCartCount);

    return () => {
      window.removeEventListener("auth-change", sync);
      window.removeEventListener("cart-change", fetchCartCount);
    };
  }, [fetchCartCount]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      clearAuth();
      router.push("/login");
    }
  };

  return (
    <header className="bg-white sticky top-0 z-50">
      <div className="border-b border-gray-100">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-8">
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center group cursor-pointer">
              <span className="text-3xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-gray-900 via-orange-600 to-red-600">
                Ma Baba
              </span>
              <div className="ml-2 flex flex-col justify-center border-l-2 border-orange-500 pl-2 leading-none">
                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500">Premium</span>
                <span className="text-xs font-bold text-gray-900">Cloth Store</span>
              </div>
            </Link>
          </div>

          <div className="flex-1 max-w-2xl hidden lg:block">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400 group-focus-within:text-orange-600 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search for premium apparel, sarees, and more..."
                className="block w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-full text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 transition-all duration-300"
              />
            </div>
          </div>

          <div className="flex items-center gap-1 md:gap-3">
            <button
              onClick={() => setShowMobileSearch(!showMobileSearch)}
              className="lg:hidden p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700"
            >
              {showMobileSearch ? <X className="w-6 h-6 text-orange-600" /> : <Search className="w-6 h-6" />}
            </button>

            <div className="relative group hidden sm:block">
              <Link
                href={isLoggedIn ? "/profile" : "/login"}
                className="flex p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700 group-hover:text-orange-600 flex-col items-center"
              >
                <User className="w-6 h-6" />
                <span className="text-[10px] font-medium mt-0.5 hidden md:block">
                  {isLoggedIn ? "Profile" : "Account"}
                </span>
              </Link>

              {isLoggedIn && (
                <div className="absolute top-full right-0 w-48 mt-1 py-2 bg-white border border-gray-100 rounded-2xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    My Profile
                  </Link>
                  <Link
                    href="/wishlist"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                    Wishlist
                  </Link>
                  <Link
                    href="/orders"
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    My Orders
                  </Link>
                  <div className="my-1 border-t border-gray-50"></div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>



            <Link
              href="/cart"
              className="p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700 group flex-col items-center relative"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-6 h-6 group-hover:text-orange-600 transition-colors" />
              <span className="text-[10px] font-medium mt-0.5 hidden md:block">Cart</span>
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-orange-600 text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1 border-2 border-white animate-in zoom-in duration-300">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {showMobileSearch && (
        <div className="lg:hidden border-b border-gray-100 bg-white px-4 py-3 animate-in slide-in-from-top duration-300">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              autoFocus
              placeholder="Search premium apparel..."
              className="block w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-full text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-100 focus:border-orange-500 transition-all"
            />
          </div>
        </div>
      )}

      <CategoryBar />
    </header>
  );
};

export default Header;
