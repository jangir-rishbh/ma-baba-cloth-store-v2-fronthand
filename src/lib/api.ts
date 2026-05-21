const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

/** Backend API path — proxy in dev, or full URL if NEXT_PUBLIC_API_URL is set */
function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (API_BASE) {
    return `${API_BASE}/api${normalized}`;
  }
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
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  gender?: string | null;
  dob?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
  profile_image?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type AuthUser = Profile;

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
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  profileImage?: string;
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

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const url = API_BASE ? `${API_BASE}/` : `${process.env.BACKEND_URL || "http://localhost:5000"}/`;
    const res = await fetch(url, { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}
