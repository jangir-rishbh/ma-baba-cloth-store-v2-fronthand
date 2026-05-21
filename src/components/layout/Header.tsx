"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, Search, User, Heart, LogOut } from "lucide-react";
import Link from "next/link";
import CategoryBar from "@/components/home/CategoryBar";
import { getStoredUser, clearAuth } from "@/lib/auth";
import { logout } from "@/lib/api";
import { useRouter } from "next/navigation";

const Header = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const sync = () => setIsLoggedIn(!!getStoredUser());
    sync();
    window.addEventListener("auth-change", sync);
    return () => window.removeEventListener("auth-change", sync);
  }, []);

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
            <button className="lg:hidden p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700">
              <Search className="w-6 h-6" />
            </button>

            <Link
              href={isLoggedIn ? "/profile" : "/login"}
              className="hidden sm:flex p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700 group flex-col items-center"
            >
              <User className="w-6 h-6 group-hover:text-orange-600 transition-colors" />
              <span className="text-[10px] font-medium mt-0.5 hidden md:block">
                {isLoggedIn ? "Profile" : "Account"}
              </span>
            </Link>

            {isLoggedIn && (
              <button
                onClick={handleLogout}
                className="hidden sm:flex p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700 group flex-col items-center"
              >
                <LogOut className="w-6 h-6 group-hover:text-orange-600 transition-colors" />
                <span className="text-[10px] font-medium mt-0.5 hidden md:block">Logout</span>
              </button>
            )}

            <button className="hidden sm:flex p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700 group flex-col items-center relative">
              <Heart className="w-6 h-6 group-hover:text-red-500 transition-colors" />
              <span className="text-[10px] font-medium mt-0.5 hidden md:block">Wishlist</span>
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>

            <Link
              href="/cart"
              className="p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700 group flex-col items-center relative"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-6 h-6 group-hover:text-orange-600 transition-colors" />
              <span className="text-[10px] font-medium mt-0.5 hidden md:block">Cart</span>
              <span className="absolute top-1.5 right-1.5 bg-black text-white text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1 border-2 border-white">
                0
              </span>
            </Link>
          </div>
        </div>
      </div>

      <CategoryBar />
    </header>
  );
};

export default Header;
