import { Product } from "@/types/product";
import { ProductVariant } from "@/types/productVariant";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

/** Backend API path — proxy in dev, or full URL if NEXT_PUBLIC_API_URL is set */
function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (API_BASE) {
    const base = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;
    return `${base}${normalized}`;
  }
  // Fallback to proxy path if no URL is defined
  return `/api/backend${normalized}`;
}

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
};

export type AuthSession = {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
};

export type Profile = {
  id: number;
  full_name: string;
  email: string;
  phone?: string | null;
  gender?: string | null;
  dob?: string | null;
  created_at?: string;
};

export type AuthUser = Profile;

export type CartItem = {
  id: number;
  user_id: number;
  product_id: number;
  variant_id: number;
  quantity?: number;
  created_at: string;
  product?: Product;
  variant?: ProductVariant;
  product_data?: Record<string, unknown> | null;
};

async function request<T>(path: string, options: RequestInit): Promise<ApiResponse<T>> {
  const res = await fetch(apiUrl(path), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  let body: ApiResponse<T>;
  try {
    body = await res.json();
  } catch {
    throw new Error(
      res.ok
        ? "Invalid response from server."
        : `Server error (${res.status}). Is the backend running on port 5000?`
    );
  }

  if (!res.ok && body.message) {
    return { ...body, success: false };
  }

  return body;
}

export async function signup(payload: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  gender?: string;
  dob?: string;
}) {
  return request<{ user: AuthUser; session: AuthSession | null }>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function login(payload: { email: string; password: string }) {
  return request<{ user: AuthUser; session: AuthSession }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logout() {
  return request<void>("/auth/logout", {
    method: "POST",
  });
}

export async function getProfile(email: string) {
  const encoded = encodeURIComponent(email.trim().toLowerCase());
  return request<Profile>(`/auth/profile/${encoded}`, {
    method: "GET",
  });
}

export async function updateProfile(
  email: string,
  payload: {
    fullName?: string;
    phone?: string;
    gender?: string;
    email?: string;
  }
) {
  const encoded = encodeURIComponent(email.trim().toLowerCase());
  return request<Profile>(`/auth/profile/${encoded}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function getCart(userId: number) {
  return request<CartItem[]>(`/cart/${userId}`, {
    method: "GET",
  });
}

export async function addToCart(
  userId: number,
  quantity: number = 1,
  variantId: number,
  product?: Pick<Product, "name" | "price" | "categoryId" | "image" | "rating" | "isNew">
) {
  return request<CartItem>("/cart", {
    method: "POST",
    body: JSON.stringify({ userId, variantId, quantity, product }),
  });
}

export async function updateCartQuantity(cartItemId: number, quantity: number) {
  return request<CartItem>(`/cart/${cartItemId}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export async function removeFromCart(cartItemId: number) {
  return request<void>(`/cart/${cartItemId}`, {
    method: "DELETE",
  });
}

export async function getWishlist(userId: number) {
  return request<CartItem[]>(`/wishlist/${userId}`, {
    method: "GET",
  });
}

export async function addToWishlist(userId: number, productId: number, product?: any) {
  return request<CartItem>("/wishlist", {
    method: "POST",
    body: JSON.stringify({ userId, productId, product }),
  });
}

export async function removeFromWishlist(wishlistItemId: number) {
  return request<void>(`/wishlist/${wishlistItemId}`, {
    method: "DELETE",
  });
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const url = `${API_BASE}/`;
    const res = await fetch(url, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function checkAdminStatus(userId: number) {
  return request<{ isAdmin: boolean; isSuperAdmin: boolean }>(`/auth/check-admin?userId=${userId}`, {
    method: "GET",
  });
}

