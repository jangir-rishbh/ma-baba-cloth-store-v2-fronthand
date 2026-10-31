"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  getWishlist as apiGetWishlist,
  addToWishlist as apiAddToWishlist,
  removeFromWishlist as apiRemoveFromWishlist,
  type CartItem,
  type Product,
} from "@/lib/api";
import { getStoredUser, notifyWishlistChange } from "@/lib/auth";
import {
  getLocalWishlist,
  saveLocalWishlist,
  addLocalWishlistItem,
  removeLocalWishlistItem,
} from "@/lib/wishlist/wishlistStorage";

type WishlistContextType = {
  wishlistItems: CartItem[];
  refreshWishlist: () => Promise<void>;
  isInWishlist: (productId: number) => boolean;
  toggleWishlist: (productId: number, product?: Product | Record<string, unknown>) => Promise<boolean>;
  removeFromWishlist: (productIdOrId: number) => Promise<boolean>;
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
  // Synchronous local-first hydration
  const [wishlistItems, setWishlistItems] = useState<CartItem[]>(() => {
    if (typeof window !== "undefined") {
      return getLocalWishlist();
    }
    return [];
  });
  const [loading, setLoading] = useState(true);

  // Merge guest wishlist into user account
  const mergeGuestWishlist = useCallback(async (userId: number, localItems: CartItem[]) => {
    const guestItems = localItems.filter((i) => i.id < 0);
    if (guestItems.length === 0) return;

    for (const item of guestItems) {
      try {
        await apiAddToWishlist(userId, item.product_id, item.product as unknown as Record<string, unknown>);
      } catch (err) {
        console.warn("[WishlistSync] Failed to merge guest wishlist item:", item.product_id, err);
      }
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    const user = getStoredUser();
    if (!user) {
      const local = getLocalWishlist();
      setWishlistItems(local);
      setLoading(false);
      return;
    }

    try {
      const local = getLocalWishlist();
      const hasGuest = local.some((i) => i.id < 0);
      if (hasGuest) {
        await mergeGuestWishlist(user.id, local);
      }

      const res = await apiGetWishlist(user.id);
      if (res.success && res.data) {
        setWishlistItems(res.data);
        saveLocalWishlist(res.data);
      }
    } catch (error) {
      console.error("[Wishlist] Failed to fetch server wishlist:", error);
      const local = getLocalWishlist();
      if (local.length > 0) {
        setWishlistItems(local);
      }
    } finally {
      setLoading(false);
    }
  }, [mergeGuestWishlist]);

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

  const isInWishlist = useCallback(
    (productId: number) => {
      return wishlistItems.some((item) => item.product_id === productId);
    },
    [wishlistItems]
  );

  const toggleWishlist = useCallback(
    async (productId: number, product?: Product | Record<string, unknown>): Promise<boolean> => {
      const exists = wishlistItems.some((item) => item.product_id === productId);
      const user = getStoredUser();

      if (exists) {
        // Optimistic remove
        const existingItem = wishlistItems.find((item) => item.product_id === productId);
        const updated = removeLocalWishlistItem(productId);
        setWishlistItems(updated);
        notifyWishlistChange();

        if (user && existingItem && existingItem.id > 0) {
          try {
            await apiRemoveFromWishlist(existingItem.id);
          } catch (err) {
            console.error("[Wishlist] Server remove failed:", err);
          }
        }
        return false;
      } else {
        // Optimistic add
        const { items: updated, addedItem } = addLocalWishlistItem({
          userId: user?.id,
          productId,
          product,
        });
        setWishlistItems(updated);
        notifyWishlistChange();

        if (user) {
          try {
            const res = await apiAddToWishlist(user.id, productId, product as unknown as Record<string, unknown>);
            if (res.success && res.data) {
              const finalItems = updated.map((item) =>
                item.product_id === productId && item.id < 0 ? res.data! : item
              );
              setWishlistItems(finalItems);
              saveLocalWishlist(finalItems);
            }
          } catch (err) {
            console.error("[Wishlist] Server add failed, rolling back:", err);
            const rolledBack = removeLocalWishlistItem(addedItem.id);
            setWishlistItems(rolledBack);
            notifyWishlistChange();
            return false;
          }
        }
        return true;
      }
    },
    [wishlistItems]
  );

  const removeFromWishlist = useCallback(
    async (productIdOrId: number): Promise<boolean> => {
      const existing = wishlistItems.find(
        (i) => i.id === productIdOrId || i.product_id === productIdOrId
      );
      const updated = removeLocalWishlistItem(productIdOrId);
      setWishlistItems(updated);
      notifyWishlistChange();

      const user = getStoredUser();
      if (user && existing && existing.id > 0) {
        try {
          await apiRemoveFromWishlist(existing.id);
          return true;
        } catch (err) {
          console.error("[Wishlist] Failed to remove from server:", err);
          return false;
        }
      }
      return true;
    },
    [wishlistItems]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        refreshWishlist,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        loading,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
