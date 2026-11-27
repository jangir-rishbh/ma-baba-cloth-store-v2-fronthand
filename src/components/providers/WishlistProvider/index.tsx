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
  isInWishlist: (productId: number, color?: string) => boolean;
  toggleWishlist: (
    productId: number,
    product?: Product | Record<string, unknown>,
    color?: string,
    variantId?: number
  ) => Promise<boolean>;
  removeFromWishlist: (productIdOrId: number, color?: string) => Promise<boolean>;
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
  // Initial State: Start empty so server and client hydration match exactly
  const [wishlistItems, setWishlistItems] = useState<CartItem[]>([]);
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
    (productId: number, color?: string) => {
      if (color) {
        return wishlistItems.some((item) => {
          if (item.product_id !== productId) return false;
          const itemColor =
            item.color ||
            (item.product as any)?.color ||
            (item.product as any)?.selectedColor ||
            (item.product_data as any)?.color;
          return itemColor && itemColor.toLowerCase() === color.toLowerCase();
        });
      }
      return wishlistItems.some((item) => item.product_id === productId);
    },
    [wishlistItems]
  );

  const toggleWishlist = useCallback(
    async (
      productId: number,
      product?: Product | Record<string, unknown>,
      color?: string,
      variantId?: number
    ): Promise<boolean> => {
      const chosenColor =
        color ||
        (product as any)?.color ||
        (product as any)?.selectedColor ||
        (product as any)?.selected_color;
      const chosenVariantId =
        variantId ||
        (product as any)?.variantId ||
        (product as any)?.variant_id;

      const existingItem = wishlistItems.find((item) => {
        if (item.product_id !== productId) return false;
        if (chosenColor) {
          const itemColor =
            item.color ||
            (item.product as any)?.color ||
            (item.product as any)?.selectedColor ||
            (item.product_data as any)?.color;
          return itemColor && itemColor.toLowerCase() === chosenColor.toLowerCase();
        }
        return true;
      });

      const user = getStoredUser();

      if (existingItem) {
        // Optimistic remove
        const updated = removeLocalWishlistItem(existingItem.id);
        setWishlistItems(updated);
        notifyWishlistChange();

        if (user && existingItem.id > 0) {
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
          variantId: chosenVariantId,
          color: chosenColor,
          product,
        });
        setWishlistItems(updated);
        notifyWishlistChange();

        if (user) {
          try {
            const res = await apiAddToWishlist(
              user.id,
              productId,
              product as unknown as Record<string, unknown>,
              chosenVariantId,
              chosenColor
            );
            if (res.success && res.data) {
              const finalItems = updated.map((item) =>
                item.product_id === productId &&
                item.id < 0 &&
                (!chosenColor || item.color === chosenColor)
                  ? res.data!
                  : item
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
    async (productIdOrId: number, color?: string): Promise<boolean> => {
      const existing = wishlistItems.find((i) => {
        if (i.id === productIdOrId) return true;
        if (i.product_id === productIdOrId) {
          if (color) {
            const itemColor =
              i.color ||
              (i.product as any)?.color ||
              (i.product_data as any)?.color;
            return itemColor && itemColor.toLowerCase() === color.toLowerCase();
          }
          return true;
        }
        return false;
      });
      const updated = removeLocalWishlistItem(
        existing ? existing.id : productIdOrId,
        color
      );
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
