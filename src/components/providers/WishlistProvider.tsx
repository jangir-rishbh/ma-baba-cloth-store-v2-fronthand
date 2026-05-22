"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getWishlist, CartItem } from "@/lib/api";
import { getStoredUser } from "@/lib/auth";

type WishlistContextType = {
  wishlistItems: CartItem[];
  refreshWishlist: () => Promise<void>;
  isInWishlist: (productId: number) => boolean;
  loading: boolean;
};

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};

export const WishlistProvider = ({ children }: { children: React.ReactNode }) => {
  const [wishlistItems, setWishlistItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshWishlist = useCallback(async () => {
    const user = getStoredUser();
    if (!user) {
      setWishlistItems([]);
      setLoading(false);
      return;
    }

    try {
      const res = await getWishlist(user.id);
      if (res.success && res.data) {
        setWishlistItems(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch wishlist:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshWishlist();

    const handleWishlistChange = () => refreshWishlist();
    const handleAuthChange = () => refreshWishlist();

    window.addEventListener("wishlist-change", handleWishlistChange);
    window.addEventListener("auth-change", handleAuthChange);

    return () => {
      window.removeEventListener("wishlist-change", handleWishlistChange);
      window.removeEventListener("auth-change", handleAuthChange);
    };
  }, [refreshWishlist]);

  const isInWishlist = (productId: number) => {
    return wishlistItems.some((item) => item.product_id === productId);
  };

  return (
    <WishlistContext.Provider value={{ wishlistItems, refreshWishlist, isInWishlist, loading }}>
      {children}
    </WishlistContext.Provider>
  );
};
