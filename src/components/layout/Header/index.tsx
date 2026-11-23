"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, Search, User, Heart, LogOut, X, MapPin } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import CategoryBar from "@/components/home/CategoryBar";
import { getStoredUser, clearAuth } from "@/lib/auth";
import { logout, type AuthUser } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/providers/CartProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";

const Header = () => {
  const [mounted, setMounted] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const router = useRouter();

  const { cartItems } = useCart();
  const { wishlistItems } = useWishlist();

  // Instant reactive counts from local-first context
  const cartCount = cartItems.reduce((acc, item) => acc + (item.quantity ?? 1), 0);
  const wishlistCount = wishlistItems.length;

  useEffect(() => {
    setMounted(true);
    const sync = () => {
      const storedUser = getStoredUser();
      setIsLoggedIn(!!storedUser);
      setUser(storedUser);
    };

    sync();

    window.addEventListener("auth-change", sync);
    return () => {
      window.removeEventListener("auth-change", sync);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      clearAuth();
      router.push("/category/men");
    }
  };

  return (
    <header className="bg-white sticky top-0 z-50">
      <div className="border-b border-gray-100">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-8">
          <div className="flex-shrink-0">
            <Link href="/category/men" className="flex items-center gap-2.5 sm:gap-3 group cursor-pointer leading-none">
              <div className="relative h-10 w-10 sm:h-12 sm:w-12 rounded-xl overflow-hidden shadow-xs border border-rose-100/80 group-hover:scale-105 transition-transform duration-300">
                <Image
                  src="/logo.png"
                  alt="Ma Baba Cloth Store"
                  width={48}
                  height={48}
                  className="h-full w-full object-cover"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="text-sm sm:text-2xl md:text-3xl font-black tracking-tighter whitespace-nowrap bg-clip-text text-transparent bg-gradient-to-br from-gray-900 via-orange-600 to-red-600">
                  Ma Baba Cloth Store
                </span>
                <span className="hidden sm:block text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  Premium Apparel & Sarees
                </span>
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
              className="lg:hidden p-2 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700"
            >
              {showMobileSearch ? <X className="w-5 h-5 text-orange-600" /> : <Search className="w-5 h-5" />}
            </button>

            <div className="relative">
              <button
                onClick={() => (mounted && isLoggedIn) ? setShowProfileMenu(!showProfileMenu) : router.push('/login')}
                className="flex p-2 md:p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700 hover:text-orange-600 flex-col items-center"
              >
                {mounted && isLoggedIn && user?.profile_image_url ? (
                  <div className="h-8 w-8 md:h-10 md:w-10 overflow-hidden rounded-full border-2 border-orange-200">
                    <img
                      src={user.profile_image_url}
                      alt={user.full_name || "Profile"}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <User className="w-5 h-5 md:w-6 md:h-6" />
                )}
                <span className="text-[9px] md:text-[10px] font-medium mt-0.5 hidden md:block">
                  {mounted && isLoggedIn ? "Profile" : "Account"}
                </span>
              </button>

              {mounted && isLoggedIn && showProfileMenu && (
                <div className="absolute top-full right-0 w-48 mt-1 py-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-50">
                  <Link
                    href="/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    My Profile
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                    Wishlist
                  </Link>
                  <Link
                    href="/addresses"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    Saved Addresses
                  </Link>
                  <Link
                    href="/orders"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-gray-700 hover:bg-orange-50 hover:text-orange-600 transition-colors"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    My Orders
                  </Link>
                  <div className="my-1 border-t border-gray-50"></div>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>

            {/* Wishlist Link with Badge */}
            <Link
              href="/wishlist"
              className="p-2 md:p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700 group flex flex-col items-center relative"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 md:w-6 md:h-6 group-hover:text-orange-600 transition-colors" />
              <span className="text-[9px] md:text-[10px] font-medium mt-0.5 hidden md:block">Wishlist</span>
              {mounted && wishlistCount > 0 && (
                <span className="absolute top-1 right-1 md:top-1.5 md:right-1.5 bg-orange-600 text-white text-[9px] md:text-[10px] font-bold min-w-[16px] h-[16px] md:min-w-[18px] md:h-[18px] flex items-center justify-center rounded-full px-0.5 md:px-1 border-2 border-white animate-in zoom-in duration-300">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Cart Link with Badge */}
            <Link
              href="/cart"
              className="p-2 md:p-2.5 hover:bg-gray-50 rounded-full transition-all duration-200 text-gray-700 group flex flex-col items-center relative"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5 md:w-6 md:h-6 group-hover:text-orange-600 transition-colors" />
              <span className="text-[9px] md:text-[10px] font-medium mt-0.5 hidden md:block">Cart</span>
              {mounted && cartCount > 0 && (
                <span className="absolute top-1 right-1 md:top-1.5 md:right-1.5 bg-orange-600 text-white text-[9px] md:text-[10px] font-bold min-w-[16px] h-[16px] md:min-w-[18px] md:h-[18px] flex items-center justify-center rounded-full px-0.5 md:px-1 border-2 border-white animate-in zoom-in duration-300">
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
