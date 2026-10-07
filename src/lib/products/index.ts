import type { Product } from "@/types/product";
import { notifyBackendError, isServerError } from "@/lib/api/backend-error";

function serverApiUrl(path: string) {
  const base = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const apiBase = base.endsWith("/api") ? base : `${base}/api`;
  return `${apiBase}${normalized}`;
}

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
  if (!res.ok && isServerError(res.status)) {
    notifyBackendError({ status: res.status, endpoint: res.url });
  }
  try {
    return await res.json();
  } catch {
    if (!res.ok && !isServerError(res.status)) {
      notifyBackendError({ status: res.status, endpoint: res.url });
    }
    throw new Error(`Server error (${res.status}). Please contact the administrator.`);
  }
}

/** Server Components — home, category, product detail */
export async function fetchProductsServer(categoryId?: number): Promise<Product[]> {
  const qs = categoryId ? `?categoryId=${categoryId}` : "";
  const url = serverApiUrl(`/products${qs}`);

  try {
    const res = await fetch(url, { cache: "no-store" });
    const body = await parseResponse<Product[]>(res);
    if (body.success && body.data) return body.data;
  } catch (err) {
    // During build, the backend might not be reachable. 
    // We catch the error so the build can complete.
    console.error("fetchProductsServer error (this is expected during build if backend is down):", err);
  }

  return [];
}

export async function fetchProductByIdServer(id: number): Promise<Product | null> {
  try {
    const res = await fetch(serverApiUrl(`/products/${id}`), { cache: "no-store" });
    const body = await parseResponse<Product>(res);
    if (body.success && body.data) return body.data;
  } catch (err) {
    console.error("fetchProductByIdServer error:", err);
  }

  return null;
}
