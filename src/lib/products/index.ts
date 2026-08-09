import type { Product } from "@/types/product";
import {
  notifyBackendError,
  safeFetch,
  isServerError,
} from "@/lib/api/backend-error";

function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/api/backend${normalized}`;
}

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

export type ProductPayload = {
  name?: string;
  description?: string;
  categoryId?: number;
  price?: number;
  stock?: number;
  isNew?: boolean;
  isVariableProduct?: boolean;
  image?: string | null;
  variants?: import("@/types/productVariant").ProductVariantPayload[];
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


/** Client — admin panel */
export async function fetchProducts(): Promise<ApiResponse<Product[]>> {
  const res = await safeFetch(apiUrl("/admin/products"), { cache: "no-store" });
  return parseResponse<Product[]>(res);
}

export async function createProduct(payload: ProductPayload): Promise<ApiResponse<Product>> {
  const res = await safeFetch(apiUrl("/admin/products"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<Product>(res);
}

export async function updateProduct(
  id: number,
  payload: ProductPayload
): Promise<ApiResponse<Product>> {
  const res = await safeFetch(apiUrl(`/admin/products/${id}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<Product>(res);
}

export async function deleteProduct(id: number): Promise<ApiResponse<void>> {
  const res = await safeFetch(apiUrl(`/admin/products/${id}`), { method: "DELETE" });
  return parseResponse<void>(res);
}

export async function bulkDeleteProducts(ids: number[]): Promise<ApiResponse<void>> {
  const res = await safeFetch(apiUrl("/admin/products/bulk"), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });
  return parseResponse<void>(res);
}

export async function seedProductsCatalog(): Promise<ApiResponse<Product[]>> {
  const res = await safeFetch(apiUrl("/admin/products/seed/catalog"), { method: "POST" });
  return parseResponse<Product[]>(res);
}

export function productToAdmin(p: Product) {
  const stock = p.stock ?? 0;
  let status: "Active" | "Low Stock" | "Out of Stock" = "Active";
  if (stock === 0) status = "Out of Stock";
  else if (stock <= 10) status = "Low Stock";

  return {
    id: p.id,
    name: p.name,
    description: p.description,
    categoryId: p.categoryId ?? null,
    price: p.price ?? 0,
    stock,
    isVariableProduct: p.isVariableProduct ?? false,
    status,
    image: p.image,
    imageCount: p.image ? 1 : 0,
    discount: p.discount,
    variants: p.variants,
    createdAt: p.createdAt,
  };
}

export async function uploadImage(file: File): Promise<ApiResponse<{ imageUrl: string }>> {
  const formData = new FormData();
  formData.append("image", file);

  const res = await safeFetch(apiUrl("/admin/upload"), {
    method: "POST",
    body: formData,
    // Note: Do not set Content-Type header when sending FormData,
    // the browser will automatically set it to multipart/form-data with the correct boundary
  });
  return parseResponse<{ imageUrl: string }>(res);
}
