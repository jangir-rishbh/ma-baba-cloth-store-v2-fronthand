import type { AuthSession, AuthUser } from "../api";

const SESSION_KEY = "ma_baba_session";
const USER_KEY = "ma_baba_user";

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

export function saveAuth(session: AuthSession, user: AuthUser) {
  if (typeof window === "undefined") return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notifyAuthChange();
}

export function clearAuth() {
  if (typeof window === "undefined") return;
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

export function updateStoredUser(user: AuthUser) {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notifyAuthChange();
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as AuthSession;
    return session.access_token ?? null;
  } catch {
    return null;
  }
}
