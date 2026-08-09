import {
  notifyBackendError,
  safeFetch,
  isServerError,
} from "@/lib/api/backend-error";

function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/api/backend${normalized}`;
}

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type VariableValue = {
  id: string;
  label: string;
};

export type ProductVariable = {
  id: string;
  name: string;
  values: VariableValue[];
  createdAt?: string;
};

export type VariablePayload = {
  name: string;
  values: { label: string }[];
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

export async function fetchVariables(): Promise<ApiResponse<ProductVariable[]>> {
  const res = await safeFetch(apiUrl("/admin/variables"), { cache: "no-store" });
  return parseResponse<ProductVariable[]>(res);
}

export async function createVariable(
  payload: VariablePayload
): Promise<ApiResponse<ProductVariable>> {
  const res = await safeFetch(apiUrl("/admin/variables"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<ProductVariable>(res);
}

export async function updateVariable(
  id: string,
  payload: VariablePayload
): Promise<ApiResponse<ProductVariable>> {
  const res = await safeFetch(apiUrl(`/admin/variables/${id}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<ProductVariable>(res);
}

export async function deleteVariable(id: string): Promise<ApiResponse<void>> {
  const res = await safeFetch(apiUrl(`/admin/variables/${id}`), { method: "DELETE" });
  return parseResponse<void>(res);
}
