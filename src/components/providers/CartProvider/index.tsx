"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import {
  getCart as apiGetCart,
  addToCart as apiAddToCart,
  updateCartQuantity as apiUpdateCartQuantity,
  removeFromCart as apiRemoveFromCart,
  type CartItem,
  type Product,
} from "@/lib/api";
import type { ProductVariant } from "@/types/productVariant";
import { getStoredUser, notifyCartChange } from "@/lib/auth";
import {
  getLocalCart,
  saveLocalCart,
  clearLocalCart,
  addLocalCartItem,
  updateLocalCartItemQuantity,
  removeLocalCartItem,
} from "@/lib/cart/cartStorage";

type AddToCartParams = {
  productId: number;
  variantId: number;
  quantity?: number;
  product?: Product;
  variant?: ProductVariant;
  size?: string;
  color?: string;
};

type CartContextType = {
  cartItems: CartItem[];
  refreshCart: () => Promise<void>;
  isInCart: (variantId: number, size?: string, color?: string) => boolean;
  loading: boolean;
  addToCart: (params: AddToCartParams) => Promise<boolean>;
  updateQuantity: (itemId: number, newQuantity: number) => Promise<boolean>;
  removeFromCart: (itemId: number) => Promise<boolean>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  // 1. Initial State: Start empty so server and client hydration match exactly
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Debounce timers reference for quantity updates: Map<itemId, NodeJS.Timeout>
  const debounceTimersRef = useRef<Map<number, NodeJS.Timeout>>(new Map());
  // Snapshot ref for optimistic rollback: Map<itemId, number>
  const snapshotQuantitiesRef = useRef<Map<number, number>>(new Map());

  // Refresh cart from backend for logged in user
  const refreshCart = useCallback(async () => {
    const user = getStoredUser();

    // If guest user, cart is empty and any local guest cart is cleared
    if (!user) {
      clearLocalCart();
      setCartItems([]);
      setLoading(false);
      return;
    }

    try {
      // Fetch consolidated cart from backend
      const res = await apiGetCart(user.id);
      if (res.success && res.data) {
        setCartItems(res.data);
        saveLocalCart(res.data);
      }
    } catch (error) {
      console.error("[Cart] Failed to refresh server cart:", error);
      // Fallback to local cached items if server is offline
      const local = getLocalCart();
      if (local.length > 0) {
        setCartItems(local);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();

    const handleCartChange = () => {
      refreshCart();
    };

    const handleAuthChange = () => {
      refreshCart();
    };

    window.addEventListener("cart-change", handleCartChange);
    window.addEventListener("auth-change", handleAuthChange);

    return () => {
      window.removeEventListener("cart-change", handleCartChange);
      window.removeEventListener("auth-change", handleAuthChange);
      // Clean up any remaining debounce timers on unmount
      debounceTimersRef.current.forEach((t) => clearTimeout(t));
      debounceTimersRef.current.clear();
    };
  }, [refreshCart]);

  // 2. Optimistic Add to Cart (Only for authenticated customer)
  const addToCart = useCallback(
    async ({ productId, variantId, quantity = 1, product, variant, size, color }: AddToCartParams): Promise<boolean> => {
      const user = getStoredUser();

      // If user is not logged in, disallow adding to cart
      if (!user) {
        return false;
      }

      const chosenSize = size || (variant as any)?.selectedSize || (product as any)?.selectedSize || (variant as any)?.size;
      const chosenColor = color || (variant as any)?.selectedColor || (product as any)?.selectedColor || (variant as any)?.color;

      // Step A: Immediate Optimistic Update in State & LocalStorage
      const { items: updatedLocal, addedItem } = addLocalCartItem({
        userId: user.id,
        productId,
        variantId,
        quantity,
        product,
        variant,
        size: chosenSize,
        color: chosenColor,
      });
      (addedItem as any).size = chosenSize;
      (addedItem as any).color = chosenColor;
      (addedItem as any).selectedSize = chosenSize;
      (addedItem as any).selectedColor = chosenColor;
      setCartItems(updatedLocal);
      notifyCartChange();

      // Step B: Background Server Synchronization
      try {
        const res = await apiAddToCart(user.id, quantity, variantId, product, chosenSize, chosenColor);
        if (res.success && res.data) {
          // Replace temp negative ID with the persistent server item
          const finalItems = updatedLocal.map((item) =>
            item.id === addedItem.id ? res.data! : item
          );
          setCartItems(finalItems);
          saveLocalCart(finalItems);
          return true;
        } else {
          throw new Error(res.message || "Failed to add to cart on server");
        }
      } catch (err) {
        console.error("[Cart] Server add failed, rolling back:", err);
        // Rollback: remove the optimistic item
        const rolledBack = removeLocalCartItem(addedItem.id);
        setCartItems(rolledBack);
        notifyCartChange();
        return false;
      }
    },
    []
  );

  // 3. Optimistic & Debounced Quantity Update
  const updateQuantity = useCallback(
    async (itemId: number, newQuantity: number): Promise<boolean> => {
      if (newQuantity < 1) return false;

      // Save initial snapshot for rollback if not already stored
      if (!snapshotQuantitiesRef.current.has(itemId)) {
        const currentItem = cartItems.find((i) => i.id === itemId);
        if (currentItem) {
          snapshotQuantitiesRef.current.set(itemId, currentItem.quantity || 1);
        }
      }

      // Step A: Immediate Optimistic UI Update
      const updated = updateLocalCartItemQuantity(itemId, newQuantity);
      setCartItems(updated);

      const user = getStoredUser();
      // If guest or local item (id < 0), local update is all that's required
      if (!user || itemId < 0) {
        notifyCartChange();
        return true;
      }

      // Step B: Debounce Server Sync (500ms delay)
      return new Promise<boolean>((resolve) => {
        const existingTimer = debounceTimersRef.current.get(itemId);
        if (existingTimer) {
          clearTimeout(existingTimer);
        }

        const timer = setTimeout(async () => {
          debounceTimersRef.current.delete(itemId);
          try {
            const res = await apiUpdateCartQuantity(itemId, newQuantity);
            if (res.success) {
              snapshotQuantitiesRef.current.delete(itemId);
              notifyCartChange();
              resolve(true);
            } else {
              throw new Error(res.message || "Server quantity update failed");
            }
          } catch (err) {
            console.error("[Cart] Quantity sync failed, rolling back:", err);
            // Rollback to snapshot
            const prevQty = snapshotQuantitiesRef.current.get(itemId) || 1;
            const rolledBack = updateLocalCartItemQuantity(itemId, prevQty);
            setCartItems(rolledBack);
            snapshotQuantitiesRef.current.delete(itemId);
            notifyCartChange();
            resolve(false);
          }
        }, 500);

        debounceTimersRef.current.set(itemId, timer);
      });
    },
    [cartItems]
  );

  // 4. Optimistic Remove from Cart
  const removeFromCart = useCallback(
    async (itemId: number): Promise<boolean> => {
      const snapshot = [...cartItems];

      // Step A: Immediate Optimistic Removal
      const updated = removeLocalCartItem(itemId);
      setCartItems(updated);
      notifyCartChange();

      const user = getStoredUser();
      // If guest or negative local id, complete
      if (!user || itemId < 0) {
        return true;
      }

      // Step B: Server Sync
      try {
        const res = await apiRemoveFromCart(itemId);
        if (
          res.success ||
          res.message?.toLowerCase().includes("not found") ||
          res.message?.toLowerCase().includes("already removed")
        ) {
          return true;
        } else {
          throw new Error(res.message || "Failed to remove from server");
        }
      } catch (err: any) {
        // If the item is already not found on the server, it is successfully removed
        if (err?.message?.toLowerCase().includes("not found")) {
          return true;
        }
        console.error("[Cart] Remove sync failed, rolling back:", err);
        setCartItems(snapshot);
        saveLocalCart(snapshot);
        notifyCartChange();
        return false;
      }
    },
    [cartItems]
  );

  const isInCart = useCallback(
    (id: number, size?: string, color?: string) => {
      return cartItems.some((item) => {
        const matchesId =
          item.variant_id === id ||
          item.product_id === id ||
          item.product?.id === id;
        if (!matchesId) return false;

        if (color) {
          const itemColor = (
            item.color ||
            item.selectedColor ||
            item.selected_color ||
            (item.variant as any)?.selectedColor ||
            (item.variant as any)?.color ||
            (item.variant?.attributes as any)?.Colour ||
            (item.variant?.attributes as any)?.Color ||
            (item.product as any)?.selectedColor ||
            ""
          )
            .toString()
            .trim()
            .toLowerCase();
          if (itemColor && itemColor !== color.toString().trim().toLowerCase()) {
            return false;
          }
        }

        if (size) {
          const itemSize = (
            item.size ||
            item.selectedSize ||
            item.selected_size ||
            (item.variant as any)?.selectedSize ||
            (item.variant as any)?.size ||
            (item.variant?.attributes as any)?.Size ||
            (item.product as any)?.selectedSize ||
            ""
          )
            .toString()
            .trim()
            .toLowerCase();
          if (itemSize && itemSize !== size.toString().trim().toLowerCase()) {
            return false;
          }
        }
        return true;
      });
    },
    [cartItems]
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        refreshCart,
        isInCart,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
