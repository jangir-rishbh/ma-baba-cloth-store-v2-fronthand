import type { CartItem } from "@/lib/api";
import type { Product } from "@/types/product";
import type { ProductVariant } from "@/types/productVariant";

const CART_STORAGE_KEY = "ma_baba_local_cart";

export function getLocalCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("[CartStorage] Failed to read local cart:", err);
    return [];
  }
}

export function saveLocalCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.error("[CartStorage] Failed to save local cart:", err);
  }
}

export function clearLocalCart(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch (err) {
    console.error("[CartStorage] Failed to clear local cart:", err);
  }
}

/**
 * Creates or updates an item in local cart.
 * If the variant already exists in local cart, increments quantity.
 * Otherwise creates a new CartItem with a temporary negative ID.
 */
export function addLocalCartItem(params: {
  userId?: number;
  productId: number;
  variantId: number;
  quantity: number;
  product?: Product;
  variant?: ProductVariant;
  size?: string;
  color?: string;
}): { items: CartItem[]; addedItem: CartItem } {
  const current = getLocalCart();
  const paramSize = (
    params.size ||
    (params.variant as any)?.selectedSize ||
    (params.product as any)?.selectedSize ||
    ""
  )
    .toString()
    .trim()
    .toLowerCase();

  const paramColor = (
    params.color ||
    (params.variant as any)?.selectedColor ||
    (params.variant as any)?.color ||
    (params.product as any)?.selectedColor ||
    ""
  )
    .toString()
    .trim()
    .toLowerCase();

  const existingIndex = current.findIndex((item) => {
    if (item.variant_id !== params.variantId) return false;
    const itemSize = (
      item.size ||
      (item.variant as any)?.selectedSize ||
      (item.product as any)?.selectedSize ||
      ""
    )
      .toString()
      .trim()
      .toLowerCase();
    const itemColor = (
      item.color ||
      (item.variant as any)?.selectedColor ||
      (item.variant as any)?.color ||
      (item.product as any)?.selectedColor ||
      ""
    )
      .toString()
      .trim()
      .toLowerCase();
    return itemSize === paramSize && itemColor === paramColor;
  });

  let addedItem: CartItem;
  let next: CartItem[];

  if (existingIndex > -1) {
    const existing = current[existingIndex];
    const newQty = (existing.quantity || 1) + params.quantity;
    addedItem = { ...existing, quantity: newQty };
    next = [...current];
    next[existingIndex] = addedItem;
  } else {
    // Negative timestamp ID ensures no collision with backend auto-increment PKs
    const tempId = -Math.abs(Date.now() + Math.floor(Math.random() * 1000));
    addedItem = {
      id: tempId,
      user_id: params.userId || 0,
      product_id: params.productId,
      variant_id: params.variantId,
      quantity: params.quantity,
      created_at: new Date().toISOString(),
      product: params.product,
      variant: params.variant,
      size: params.size,
      color: params.color,
      selected_size: params.size,
      selected_color: params.color,
      selectedSize: params.size,
      selectedColor: params.color,
    } as any;
    next = [addedItem, ...current];
  }

  saveLocalCart(next);
  return { items: next, addedItem };
}

export function updateLocalCartItemQuantity(id: number, quantity: number): CartItem[] {
  const current = getLocalCart();
  const next = current.map((item) => (item.id === id ? { ...item, quantity } : item));
  saveLocalCart(next);
  return next;
}

export function removeLocalCartItem(id: number): CartItem[] {
  const current = getLocalCart();
  const next = current.filter((item) => item.id !== id);
  saveLocalCart(next);
  return next;
}

