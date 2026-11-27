import type { CartItem } from "@/lib/api";
import type { Product } from "@/types/product";

const WISHLIST_STORAGE_KEY = "ma_baba_local_wishlist";

export function getLocalWishlist(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("[WishlistStorage] Failed to read local wishlist:", err);
    return [];
  }
}

export function saveLocalWishlist(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.error("[WishlistStorage] Failed to save local wishlist:", err);
  }
}

export function clearLocalWishlist(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(WISHLIST_STORAGE_KEY);
  } catch (err) {
    console.error("[WishlistStorage] Failed to clear local wishlist:", err);
  }
}

export function addLocalWishlistItem(params: {
  userId?: number;
  productId: number;
  variantId?: number;
  color?: string;
  product?: Product | Record<string, unknown>;
}): { items: CartItem[]; addedItem: CartItem } {
  const current = getLocalWishlist();
  const chosenColor = params.color || (params.product as any)?.color || (params.product as any)?.selectedColor;
  const chosenVariantId = params.variantId || (params.product as any)?.variantId || (params.product as any)?.variant_id || 0;

  const existingIndex = current.findIndex((item) => {
    if (item.product_id !== params.productId) return false;
    if (chosenColor) {
      const itemColor = item.color || (item.product as any)?.color || (item.product_data as any)?.color;
      return itemColor && itemColor.toLowerCase() === chosenColor.toLowerCase();
    }
    return true;
  });

  if (existingIndex > -1) {
    return { items: current, addedItem: current[existingIndex] };
  }

  const tempId = -Math.abs(Date.now() + Math.floor(Math.random() * 1000));
  const addedItem: CartItem = {
    id: tempId,
    user_id: params.userId || 0,
    product_id: params.productId,
    variant_id: chosenVariantId,
    color: chosenColor || null,
    quantity: 1,
    created_at: new Date().toISOString(),
    product: {
      ...(params.product as any),
      color: chosenColor,
    } as Product,
    product_data: {
      ...(params.product as any),
      color: chosenColor,
      variant_id: chosenVariantId,
    },
  };

  const next = [addedItem, ...current];
  saveLocalWishlist(next);
  return { items: next, addedItem };
}

export function removeLocalWishlistItem(productIdOrId: number, color?: string): CartItem[] {
  const current = getLocalWishlist();
  const next = current.filter((item) => {
    if (item.id === productIdOrId) return false;
    if (item.product_id === productIdOrId) {
      if (color) {
        const itemColor = item.color || (item.product as any)?.color || (item.product_data as any)?.color;
        return !itemColor || itemColor.toLowerCase() !== color.toLowerCase();
      }
      return false;
    }
    return true;
  });
  saveLocalWishlist(next);
  return next;
}

