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
  if (inMemoryAccessToken) return inMemoryAccessToken;
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.access_token) {
          inMemoryAccessToken = parsed.access_token;
          return parsed.access_token;
        }
      }
    } catch {}
  }
  return null;
}

export function saveAuth(session: AuthSession, user: AuthUser): void {
  if (typeof window === "undefined") return;
  inMemoryAccessToken = session.access_token;
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {}
  notifyAuthChange();
}

export function clearAuth(): void {
  if (typeof window === "undefined") return;
  inMemoryAccessToken = null;
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {}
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
        // Only clear persistent auth if backend explicitly rejected session (401/403).
        // Transient server downtime or 5xx errors should never wipe user session.
        if (res.status === 401 || res.status === 403) {
          clearAuth();
        }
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
        try {
          localStorage.setItem(
            SESSION_KEY,
            JSON.stringify({
              access_token: newToken,
              refresh_token: "",
            })
          );
        } catch {}
        if (json?.data?.user) {
          updateStoredUser(json.data.user);
        }
        return newToken;
      }

      clearAuth();
      return null;
    } catch (err) {
      console.error("Silent refresh error (network/server):", err);
      // Network error or fetch exception: do not wipe user auth
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

