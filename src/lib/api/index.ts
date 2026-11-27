import { Product } from "@/types/product";
export type { Product };
import { ProductVariant } from "@/types/productVariant";
import {
  notifyBackendError,
  safeFetch,
  isServerError,
  SERVER_ERROR_MESSAGE,
} from "./backend-error";
import { getAccessToken, refreshAuthToken, clearAuth, getStoredUser } from "../auth";

function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/api/backend${normalized}`;
}

export type ApiResponse<T> = {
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
  profile_image_url?: string | null;
  created_at?: string;
};

export type AuthUser = Profile;

export type CartItem = {
  id: number;
  user_id: number;
  product_id: number;
  variant_id: number;
  quantity?: number;
  stock?: number;
  is_out_of_stock?: boolean;
  size?: string | null;
  color?: string | null;
  selected_size?: string | null;
  selected_color?: string | null;
  selectedSize?: string | null;
  selectedColor?: string | null;
  created_at: string;
  product?: Product;
  variant?: ProductVariant;
  product_data?: Record<string, unknown> | null;
};

export async function request<T>(
  path: string,
  options: RequestInit = {},
  isRetry: boolean = false
): Promise<ApiResponse<T>> {
  let token = getAccessToken();
  if (!token && typeof window !== "undefined" && getStoredUser()) {
    token = await refreshAuthToken();
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await safeFetch(apiUrl(path), {
      ...options,
      credentials: "include",
      headers,
    });
  } catch (err) {
    // safeFetch already notified the backend-error banner
    console.error(`Backend request failed (${path}):`, err);
    throw new Error(SERVER_ERROR_MESSAGE);
  }

  // Handle 401 Unauthorized or 403 Forbidden: Attempt silent refresh and retry if not an auth endpoint
  if (
    (res.status === 401 || res.status === 403) &&
    !isRetry &&
    !path.startsWith("/auth/login") &&
    !path.startsWith("/auth/refresh") &&
    !path.startsWith("/auth/signup")
  ) {
    const newToken = await refreshAuthToken();
    if (newToken) {
      return request<T>(path, options, true);
    }
  }

  let body: ApiResponse<T>;
  try {
    body = await res.json();
  } catch {
    if (!res.ok) notifyBackendError({ status: res.status, endpoint: path });
    return {
      success: false,
      message: res.statusText || "Server error. Please contact the administrator.",
    } as ApiResponse<T>;
  }

  if (!res.ok) {
    if (isServerError(res.status)) {
      notifyBackendError({ status: res.status, endpoint: path, message: body.message });
    }
    return { ...body, success: false };
  }

  return body;
}

export async function checkEmail(email: string) {
  return request<{ exists: boolean }>("/auth/check-email", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function sendOtp(email: string) {
  return request<void>("/auth/send-otp", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function verifyOtp(email: string, otp: string) {
  return request<{ emailVerified: boolean }>("/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

export async function signup(payload: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  gender?: string;
  dob?: string;
  emailVerified?: boolean;
}) {
  return request<{ user: AuthUser; session: AuthSession | null }>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function login(payload: { email: string; password: string }) {
  return request<{
    otpMethodRequired?: boolean;
    otpSent?: boolean;
    emailNotVerified?: boolean;
    email?: string;
    session?: AuthSession;
    user?: AuthUser;
  }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginVerifyOtp(email: string, otp: string) {
  return request<{ user: AuthUser; session: AuthSession }>("/auth/login/verify-otp", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

export async function loginSendVerifyOtp(email: string) {
  return request<void>("/auth/login/send-verify-otp", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function loginSendEmailOtp(email: string) {
  return request<{ otpSent: boolean; email: string }>("/auth/login/send-email-otp", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function loginSendMobileOtp(email: string) {
  return request<{ otpSent: boolean; email: string; remainingCooldown?: number }>("/auth/login/send-mobile-otp", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function loginVerifyEmail(email: string, otp: string) {
  return request<{ user: AuthUser; session: AuthSession }>("/auth/login/verify-email", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

export async function logout() {
  try {
    return await request<void>("/auth/logout", {
      method: "POST",
    });
  } finally {
    clearAuth();
  }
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
    dob?: string;
    profile_image_url?: string;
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
  product?: any,
  size?: string,
  color?: string
) {
  const chosenSize = size || product?.selectedSize || product?.size;
  const chosenColor = color || product?.selectedColor || product?.color;
  return request<CartItem>("/cart", {
    method: "POST",
    body: JSON.stringify({
      userId,
      variantId,
      quantity,
      product,
      size: chosenSize,
      color: chosenColor,
      selectedSize: chosenSize,
      selectedColor: chosenColor,
    }),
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

export async function addToWishlist(
  userId: number,
  productId: number,
  product?: Record<string, unknown>,
  variantId?: number,
  color?: string
) {
  const chosenColor = color || (product as any)?.color || (product as any)?.selectedColor || (product as any)?.selected_color;
  const chosenVariantId = variantId || (product as any)?.variantId || (product as any)?.variant_id;
  return request<CartItem>("/wishlist", {
    method: "POST",
    body: JSON.stringify({
      userId,
      productId,
      variantId: chosenVariantId,
      color: chosenColor,
      product: {
        ...(product || {}),
        color: chosenColor,
        variant_id: chosenVariantId,
      },
    }),
  });
}

export async function removeFromWishlist(wishlistItemId: number) {
  return request<void>(`/wishlist/${wishlistItemId}`, {
    method: "DELETE",
  });
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const url = `/api/backend/`;
    const res = await fetch(url, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendResetOtp(email: string) {
  return request<void>("/auth/send-reset-otp", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function verifyResetOtp(email: string, otp: string) {
  return request<{ resetToken: string }>("/auth/verify-reset-otp", {
    method: "POST",
    body: JSON.stringify({ email, otp }),
  });
}

export async function resetPassword(email: string, password: string, resetToken?: string) {
  return request<void>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ email, password, resetToken }),
  });
}

export async function changePassword(
  email: string,
  payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }
) {
  const encoded = encodeURIComponent(email.trim().toLowerCase());
  return request<void>(`/auth/profile/${encoded}/change-password`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function uploadProfileImage(email: string, file: File) {
  const encoded = encodeURIComponent(email.trim().toLowerCase());
  const endpoint = `/auth/profile/${encoded}/image`;
  const formData = new FormData();
  formData.append("image", file);

  const token = getAccessToken();
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await safeFetch(apiUrl(endpoint), {
      method: "POST",
      credentials: "include",
      headers,
      body: formData,
    });
  } catch (err) {
    // safeFetch already notified the backend-error banner
    console.error("Profile image upload failed:", err);
    throw new Error(SERVER_ERROR_MESSAGE);
  }

  let body: ApiResponse<Profile>;
  try {
    body = await res.json();
  } catch {
    if (!res.ok) notifyBackendError({ status: res.status, endpoint });
    throw new Error(
      res.ok
        ? "Invalid response from server."
        : "Server error. Please contact the administrator."
    );
  }

  if (!res.ok) {
    if (isServerError(res.status)) {
      notifyBackendError({ status: res.status, endpoint, message: body.message });
    }
    return { ...body, success: false } as ApiResponse<Profile>;
  }

  return body;
}
