"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getCart, CartItem } from "@/lib/api";
import { getStoredUser } from "@/lib/auth";

type CartContextType = {
  cartItems: CartItem[];
  refreshCart: () => Promise<void>;
  isInCart: (productId: number) => boolean;
  loading: boolean;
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
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshCart = useCallback(async () => {
    const user = getStoredUser();
    if (!user) {
      setCartItems([]);
      setLoading(false);
      return;
    }

    try {
      const res = await getCart(user.id);
      if (res.success && res.data) {
        setCartItems(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch cart:", error);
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
    };
  }, [refreshCart]);

  const isInCart = (variantId: number) => {
    return cartItems.some((item) => item.variant_id === variantId);
  };

  return (
    <CartContext.Provider value={{ cartItems, refreshCart, isInCart, loading }}>
      {children}
    </CartContext.Provider>
  );
};
