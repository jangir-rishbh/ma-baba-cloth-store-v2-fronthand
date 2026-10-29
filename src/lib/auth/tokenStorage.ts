import type { AuthSession, AuthUser } from "../api";

const USER_KEY = "ma_baba_user";
const SESSION_KEY = "ma_baba_session";

let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

function notifyAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth-change"));
  }
}

export function notifyCartChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cart-change"));
  }
}

export function notifyWishlistChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("wishlist-change"));
  }
}

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function saveAuth(session: AuthSession, user: AuthUser): void {
  if (typeof window === "undefined") return;
  inMemoryAccessToken = session.access_token;
  // Security Hardening: Never store raw access tokens in localStorage
  localStorage.removeItem(SESSION_KEY);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notifyAuthChange();
}

export function clearAuth(): void {
  if (typeof window === "undefined") return;
  inMemoryAccessToken = null;
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(USER_KEY);
  notifyAuthChange();
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function updateStoredUser(user: AuthUser): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notifyAuthChange();
}

/**
 * Single-Flight Mutex for silent refresh via HttpOnly cookie
 */
export async function refreshAuthToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch("/api/backend/auth/refresh", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        clearAuth();
        return null;
      }

      const json = await res.json();
      const newToken =
        json?.data?.accessToken ||
        json?.data?.session?.access_token ||
        json?.accessToken ||
        null;

      if (newToken) {
        inMemoryAccessToken = newToken;
        if (json?.data?.user) {
          updateStoredUser(json.data.user);
        }
        return newToken;
      }

      clearAuth();
      return null;
    } catch (err) {
      console.error("Silent refresh error:", err);
      clearAuth();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

