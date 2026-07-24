import type { ProductVariant, ProductVariantPayload } from "@/types/productVariant";

function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/api/backend${normalized}`;
}

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
  try {
    return await res.json();
  } catch {
    throw new Error(`Server error (${res.status}). Is the backend running?`);
  }
}

export async function fetchProductVariants(
  productId: number
): Promise<ApiResponse<ProductVariant[]>> {
  const res = await fetch(apiUrl(`/admin/products/${productId}/variants`), {
    cache: "no-store",
  });
  return parseResponse<ProductVariant[]>(res);
}

export async function addProductVariants(
  productId: number,
  variants: ProductVariantPayload | ProductVariantPayload[]
): Promise<ApiResponse<ProductVariant[]>> {
  const res = await fetch(apiUrl(`/admin/products/${productId}/variants`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(variants),
  });
  return parseResponse<ProductVariant[]>(res);
}

export async function replaceProductVariants(
  productId: number,
  variants: ProductVariantPayload[]
): Promise<ApiResponse<ProductVariant[]>> {
  const res = await fetch(apiUrl(`/admin/products/${productId}/variants`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ variants }),
  });
  return parseResponse<ProductVariant[]>(res);
}

export async function updateProductVariant(
  productId: number,
  variantId: string,
  payload: ProductVariantPayload
): Promise<ApiResponse<ProductVariant>> {
  const res = await fetch(apiUrl(`/admin/products/${productId}/variants/${variantId}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<ProductVariant>(res);
}

export async function deleteProductVariant(
  productId: number,
  variantId: string
): Promise<ApiResponse<void>> {
  const res = await fetch(apiUrl(`/admin/products/${productId}/variants/${variantId}`), {
    method: "DELETE",
  });
  return parseResponse<void>(res);
}
