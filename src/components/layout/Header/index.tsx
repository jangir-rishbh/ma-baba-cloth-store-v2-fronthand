"use client";

import { useEffect, useState, useRef } from "react";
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
  const [searchQuery, setSearchQuery] = useState("");
  const profileMenuRef = useRef<HTMLDivElement>(null);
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

  // Close profile menu on click outside or escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowProfileMenu(false);
        setShowMobileSearch(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      clearAuth();
      router.push("/");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/category/men?search=${encodeURIComponent(searchQuery.trim())}`);
    setShowMobileSearch(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100/90 transition-all duration-200">
      {/* ── Main Top Bar ────────────────────────────────────────── */}
      <div className="container mx-auto px-3.5 sm:px-6 h-14 sm:h-[66px] flex items-center justify-between gap-2 sm:gap-8">
        
        {/* Brand Logo & Name */}
        <div className="flex-shrink-0 min-w-0">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group cursor-pointer select-none">
            <div className="relative h-9 w-9 sm:h-11 sm:w-11 rounded-xl overflow-hidden border border-gray-200/80 bg-white shadow-xs group-hover:border-gray-400 group-hover:shadow-sm transition-all duration-200 shrink-0">
              <Image
                src="/logo.png"
                alt="Ma Baba Cloth Store"
                width={44}
                height={44}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                priority
              />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <span className="text-[13.5px] xs:text-base sm:text-lg font-bold tracking-tight text-gray-900 group-hover:text-black transition-colors leading-tight whitespace-nowrap truncate">
                Ma Baba <span className="font-semibold text-gray-700">Cloth Store</span>
              </span>
              <span className="hidden sm:block text-[9px] font-semibold uppercase tracking-[0.22em] text-gray-400 mt-0.5">
                Premium Apparel & Sarees
              </span>
            </div>
          </Link>
        </div>

        {/* Compact & Refined Search Bar (Desktop) */}
        <div className="flex-1 max-w-md hidden md:block">
          <form onSubmit={handleSearchSubmit} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-gray-900 transition-colors">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search apparel, sarees, suits, accessories..."
              className="block w-full pl-10 pr-9 py-2 sm:py-2.5 bg-gray-50/80 hover:bg-gray-100/70 border border-gray-200/80 rounded-full text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900/10 transition-all duration-200"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-700 transition-colors"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>
        </div>

        {/* Quick Action Icons (Clean & Responsive for Mobile & Desktop) */}
        <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
          {/* Mobile Search Toggle */}
          <button
            onClick={() => setShowMobileSearch(!showMobileSearch)}
            className={`md:hidden w-8.5 h-8.5 sm:w-10 sm:h-10 flex items-center justify-center rounded-full transition-colors ${
              showMobileSearch ? 'bg-gray-100 text-gray-950' : 'text-gray-700 hover:bg-gray-100'
            }`}
            aria-label="Search"
          >
            {showMobileSearch ? <X className="w-4.5 h-4.5" /> : <Search className="w-4.5 h-4.5" />}
          </button>

          {/* Wishlist Link with Refined Badge */}
          <Link
            href="/wishlist"
            className="w-8.5 h-8.5 sm:w-10 sm:h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-700 hover:text-gray-950 transition-colors relative"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            {mounted && wishlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 bg-gray-950 text-white text-[9px] sm:text-[10px] font-bold min-w-[16px] h-[16px] sm:min-w-[17px] sm:h-[17px] flex items-center justify-center rounded-full px-1 ring-2 ring-white animate-in zoom-in-75 duration-200">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Shopping Cart Link with Refined Badge */}
          <Link
            href="/cart"
            className="w-8.5 h-8.5 sm:w-10 sm:h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-700 hover:text-gray-950 transition-colors relative"
            aria-label="Shopping Cart"
            title="Cart"
          >
            <ShoppingCart className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            {mounted && cartCount > 0 && (
              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 bg-gray-950 text-white text-[9px] sm:text-[10px] font-bold min-w-[16px] h-[16px] sm:min-w-[17px] sm:h-[17px] flex items-center justify-center rounded-full px-1 ring-2 ring-white animate-in zoom-in-75 duration-200">
                {cartCount}
              </span>
            )}
          </Link>

          {/* User Profile / Menu */}
          <div className="relative" ref={profileMenuRef}>
            <button
              onClick={() => (mounted && isLoggedIn) ? setShowProfileMenu(!showProfileMenu) : router.push('/login')}
              className="w-8.5 h-8.5 sm:w-10 sm:h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-700 hover:text-gray-950 transition-colors"
              aria-label={mounted && isLoggedIn ? "Account menu" : "Login"}
              title={mounted && isLoggedIn ? (user?.full_name || "Account") : "Login"}
            >
              {mounted && isLoggedIn && user?.profile_image_url ? (
                <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full overflow-hidden ring-1 ring-gray-200 hover:ring-gray-900 transition-all">
                  <img
                    src={user.profile_image_url}
                    alt={user.full_name || "Profile"}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <User className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
              )}
            </button>

            {/* Profile Dropdown Menu */}
            {mounted && isLoggedIn && showProfileMenu && (
              <div className="absolute top-full right-0 w-52 sm:w-56 mt-2 py-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2.5 border-b border-gray-100">
                  <p className="text-xs font-semibold text-gray-900 truncate">
                    {user?.full_name || "My Account"}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate mt-0.5">
                    {user?.email || ""}
                  </p>
                </div>
                <div className="py-1">
                  <Link
                    href="/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-950 transition-colors"
                  >
                    <User className="w-4 h-4 text-gray-400" />
                    My Profile
                  </Link>
                  <Link
                    href="/orders"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-950 transition-colors"
                  >
                    <ShoppingCart className="w-4 h-4 text-gray-400" />
                    My Orders
                  </Link>
                  <Link
                    href="/addresses"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-950 transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-gray-400" />
                    Saved Addresses
                  </Link>
                  <Link
                    href="/wishlist"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-950 transition-colors"
                  >
                    <Heart className="w-4 h-4 text-gray-400" />
                    Wishlist
                  </Link>
                </div>
                <div className="border-t border-gray-100 pt-1 mt-1">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50/80 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4 text-red-500" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Search Bar Dropdown */}
      {showMobileSearch && (
        <div className="md:hidden border-t border-gray-100 bg-white px-3.5 py-2.5 animate-in slide-in-from-top-2 duration-200 shadow-xs">
          <form onSubmit={handleSearchSubmit} className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search apparel, sarees, suits, accessories..."
              className="block w-full pl-10 pr-9 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-900 focus:outline-none focus:bg-white focus:border-gray-900 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-700"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </form>
        </div>
      )}

      {/* Seamless Integrated Category Bar */}
      <CategoryBar />
    </header>
  );
};

export default Header;
