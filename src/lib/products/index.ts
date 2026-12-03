import type { Product, PaginationMeta, PaginatedProductsResponse } from "@/types/product";
import { notifyBackendError, isServerError } from "@/lib/api/backend-error";

function serverApiUrl(path: string) {
  const base = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const apiBase = base.endsWith("/api") ? base : `${base}/api`;
  return `${apiBase}${normalized}`;
}

export type ProductFetchParams = {
  categoryId?: number;
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  isNew?: boolean;
  onSale?: boolean;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: PaginationMeta;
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

function buildQueryString(params: ProductFetchParams = {}): string {
  const searchParams = new URLSearchParams();
  if (params.categoryId !== undefined) searchParams.set("categoryId", String(params.categoryId));
  if (params.page !== undefined) searchParams.set("page", String(params.page));
  if (params.limit !== undefined) searchParams.set("limit", String(params.limit));
  if (params.search) searchParams.set("search", params.search.trim());
  if (params.sort) searchParams.set("sort", params.sort.trim());
  if (params.isNew) searchParams.set("isNew", "true");
  if (params.onSale) searchParams.set("onSale", "true");

  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

/**
 * Server Components — Paginated fetching for category and listing pages
 */
export async function fetchPaginatedProductsServer(
  params: ProductFetchParams = {}
): Promise<{ products: Product[]; pagination: PaginationMeta }> {
  const qs = buildQueryString(params);
  const url = serverApiUrl(`/products${qs}`);

  try {
    const res = await fetch(url, {
      next: { revalidate: 30, tags: ["products"] },
    });
    const body = await parseResponse<Product[]>(res);
    if (body.success && body.data) {
      return {
        products: body.data,
        pagination: body.pagination || {
          page: params.page || 1,
          limit: params.limit || body.data.length,
          total: body.data.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    }
  } catch (err) {
    console.error("fetchPaginatedProductsServer error (fallback empty):", err);
  }

  return { products: [], pagination: DEFAULT_PAGINATION };
}

/**
 * Backwards-compatible server fetcher (supports either categoryId number or params object)
 */
export async function fetchProductsServer(
  arg?: number | ProductFetchParams
): Promise<Product[]> {
  const params: ProductFetchParams =
    typeof arg === "number" ? { categoryId: arg } : arg || {};
  const res = await fetchPaginatedProductsServer(params);
  return res.products;
}

/**
 * Client-side paginated fetcher for Infinite Scroll batches
 */
export async function fetchPaginatedProductsClient(
  params: ProductFetchParams = {}
): Promise<{ products: Product[]; pagination: PaginationMeta }> {
  const qs = buildQueryString(params);
  const url = `/api/backend/products${qs}`;

  try {
    const res = await fetch(url, { method: "GET" });
    const body = await parseResponse<Product[]>(res);
    if (body.success && body.data) {
      return {
        products: body.data,
        pagination: body.pagination || {
          page: params.page || 1,
          limit: params.limit || body.data.length,
          total: body.data.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        },
      };
    }
  } catch (err) {
    console.error("fetchPaginatedProductsClient error:", err);
  }

  return { products: [], pagination: DEFAULT_PAGINATION };
}

/**
 * Server Components — fetch single product details
 */
export async function fetchProductByIdServer(id: number): Promise<Product | null> {
  try {
    const res = await fetch(serverApiUrl(`/products/${id}`), {
      next: { revalidate: 60, tags: ["products", `product-${id}`] },
    });
    const body = await parseResponse<Product>(res);
    if (body.success && body.data) return body.data;
  } catch (err) {
    console.error("fetchProductByIdServer error:", err);
  }

  return null;
}

/**
 * Server Components — fetch single product details by slug
 */
export async function fetchProductBySlugServer(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(serverApiUrl(`/products/${encodeURIComponent(slug)}`), {
      next: { revalidate: 60, tags: ["products", `product-slug-${slug}`] },
    });
    const body = await parseResponse<Product>(res);
    if (body.success && body.data) return body.data;
  } catch (err) {
    console.error("fetchProductBySlugServer error:", err);
  }

  return null;
}

export type StorefrontCategory = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  parentId?: number | null;
};

/**
 * Server Components — resolve any category or subcategory by slug dynamically
 */
export async function fetchCategoryBySlugServer(slug: string): Promise<StorefrontCategory | null> {
  const target = slug.trim().toLowerCase();
  if (!target) return null;
  try {
    const res = await fetch(serverApiUrl("/categories"), {
      next: { revalidate: 120, tags: ["categories", "products"] },
    });
    const body = await parseResponse<StorefrontCategory[]>(res);
    const list = (body.data || (body as { categories?: StorefrontCategory[] }).categories || []) as StorefrontCategory[];
    return list.find((c) => (c.slug || "").toLowerCase() === target) || null;
  } catch (err) {
    console.error("fetchCategoryBySlugServer error:", err);
    return null;
  }
}
