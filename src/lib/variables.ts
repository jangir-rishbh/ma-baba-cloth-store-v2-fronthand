const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

function apiUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (API_BASE) {
    const base = API_BASE.endsWith("/api") ? API_BASE : `${API_BASE}/api`;
    return `${base}${normalized}`;
  }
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
  try {
    return await res.json();
  } catch {
    throw new Error(`Server error (${res.status}). Is the backend running?`);
  }
}

export async function fetchVariables(): Promise<ApiResponse<ProductVariable[]>> {
  const res = await fetch(apiUrl("/admin/variables"), { cache: "no-store" });
  return parseResponse<ProductVariable[]>(res);
}

export async function createVariable(
  payload: VariablePayload
): Promise<ApiResponse<ProductVariable>> {
  const res = await fetch(apiUrl("/admin/variables"), {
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
  const res = await fetch(apiUrl(`/admin/variables/${id}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseResponse<ProductVariable>(res);
}

export async function deleteVariable(id: string): Promise<ApiResponse<void>> {
  const res = await fetch(apiUrl(`/admin/variables/${id}`), { method: "DELETE" });
  return parseResponse<void>(res);
}
