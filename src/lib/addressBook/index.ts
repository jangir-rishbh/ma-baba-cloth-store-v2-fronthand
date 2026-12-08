import type { AddressFormValues, SavedAddress } from "@/types/address";
import { request } from "@/lib/api";

const STORAGE_KEY = "mb-saved-addresses";

export function getSavedAddresses(): SavedAddress[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedAddress[]) : [];
  } catch {
    return [];
  }
}

export function persistLocalAddresses(list: SavedAddress[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // storage may be unavailable (private mode / quota) — ignore
  }
}

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `addr_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/** Synchronous local add (used offline or for instant UI updates) */
export function addSavedAddress(values: AddressFormValues): SavedAddress[] {
  const list = getSavedAddresses();
  const entry: SavedAddress = {
    ...values,
    id: makeId(),
    createdAt: new Date().toISOString(),
  };
  let next = [...list, entry];
  if (entry.isDefault) {
    next = next.map((a) => ({ ...a, isDefault: a.id === entry.id }));
  }
  persistLocalAddresses(next);
  return next;
}

/** Synchronous local update */
export function updateSavedAddress(entry: SavedAddress): SavedAddress[] {
  let next = getSavedAddresses().map((a) => (a.id === entry.id ? entry : a));
  if (entry.isDefault) {
    next = next.map((a) => ({ ...a, isDefault: a.id === entry.id }));
  }
  persistLocalAddresses(next);
  return next;
}

/** Synchronous local delete */
export function deleteSavedAddress(id: string): SavedAddress[] {
  const next = getSavedAddresses().filter((a) => a.id !== id);
  persistLocalAddresses(next);
  return next;
}

/** Synchronous local set default */
export function setDefaultAddress(id: string): SavedAddress[] {
  const next = getSavedAddresses().map((a) => ({ ...a, isDefault: a.id === id }));
  persistLocalAddresses(next);
  return next;
}

export function getDefaultAddress(): SavedAddress | undefined {
  return getSavedAddresses().find((a) => a.isDefault);
}

// ─── Backend API Operations ──────────────────────────────────────────

/**
 * Fetch all addresses from the backend database for the logged-in user.
 * Syncs the local storage cache upon success.
 */
export async function fetchUserAddresses(userId?: number | string): Promise<SavedAddress[]> {
  try {
    const validId = userId && String(userId) !== "undefined" && String(userId) !== "null" ? userId : "";
    const endpoint = validId ? `/addresses/${validId}` : "/addresses";
    const res = await request<SavedAddress[]>(endpoint, {
      method: "GET",
    });
    if (res.success && Array.isArray(res.data)) {
      const addresses: SavedAddress[] = res.data;
      persistLocalAddresses(addresses);
      return addresses;
    }
  } catch (err) {
    console.error("Failed to fetch addresses from backend:", err);
  }
  return getSavedAddresses();
}

/**
 * Save a new address in the backend database.
 */
export async function saveAddressToBackend(
  userId: number,
  values: AddressFormValues
): Promise<SavedAddress | null> {
  try {
    const res = await request<SavedAddress>("/addresses", {
      method: "POST",
      body: JSON.stringify({
        userId,
        fullName: values.fullName,
        phone: values.phone,
        altPhone: values.altPhone || null,
        pincode: values.pincode,
        state: values.state,
        city: values.city,
        houseNo: values.addressLine,
        roadArea: values.locality,
        landmark: values.landmark || null,
        addressType: values.addressType === "work" ? "office" : "home",
        isDefault: Boolean(values.isDefault),
      }),
    });
    if (res.success && res.data) {
      const saved: SavedAddress = res.data;
      const current = getSavedAddresses().filter((a) => a.id !== saved.id);
      let updated = [saved, ...current];
      if (saved.isDefault) {
        updated = updated.map((a) => ({ ...a, isDefault: a.id === saved.id }));
      }
      persistLocalAddresses(updated);
      return saved;
    }
  } catch (err) {
    console.error("Failed to save address to backend:", err);
  }

  // Fallback to local save if backend request fails
  const localList = addSavedAddress(values);
  return localList[localList.length - 1] || null;
}

/**
 * Update an existing address in the backend database.
 */
export async function updateAddressInBackend(
  id: string,
  values: Partial<AddressFormValues>,
  userId?: number
): Promise<SavedAddress | null> {
  try {
    const res = await request<SavedAddress>(`/addresses/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        userId,
        fullName: values.fullName,
        phone: values.phone,
        altPhone: values.altPhone,
        pincode: values.pincode,
        state: values.state,
        city: values.city,
        houseNo: values.addressLine,
        roadArea: values.locality,
        landmark: values.landmark,
        addressType: values.addressType === "work" ? "office" : values.addressType === "home" ? "home" : undefined,
        isDefault: values.isDefault,
      }),
    });
    if (res.success && res.data) {
      const updatedItem: SavedAddress = res.data;
      const updatedList = getSavedAddresses().map((a) => (a.id === updatedItem.id ? updatedItem : a));
      persistLocalAddresses(updatedList);
      return updatedItem;
    }
  } catch (err) {
    console.error("Failed to update address in backend:", err);
  }
  return null;
}

/**
 * Delete an address in backend database and local cache.
 */
export async function deleteAddressFromBackend(id: string): Promise<boolean> {
  deleteSavedAddress(id);
  try {
    const res = await request<void>(`/addresses/${id}`, {
      method: "DELETE",
    });
    return Boolean(res.success);
  } catch (err) {
    console.error("Failed to delete address in backend:", err);
    return false;
  }
}

/**
 * Set an address as default in backend database and local cache.
 */
export async function setDefaultAddressInBackend(id: string, userId?: number): Promise<boolean> {
  setDefaultAddress(id);
  try {
    const res = await request<void>(`/addresses/${id}/default`, {
      method: "PATCH",
      body: JSON.stringify({ userId }),
    });
    return Boolean(res.success);
  } catch (err) {
    console.error("Failed to set default address in backend:", err);
    return false;
  }
}

/**
 * Resolves the user's default saved address (or first saved address) from backend if signed in,
 * falling back to local storage.
 */
export async function resolveDefaultSavedAddress(
  userId?: number | string
): Promise<SavedAddress | null> {
  let list: SavedAddress[] = [];
  if (userId) {
    list = await fetchUserAddresses(userId);
  } else {
    list = getSavedAddresses();
  }
  if (!list.length) return null;
  return list.find((a) => a.isDefault) || list[0] || null;
}
