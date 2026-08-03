import type { AddressFormValues, SavedAddress } from "@/types/address";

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

function persist(list: SavedAddress[]) {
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

/** Add a new address. If marked default, un-marks all others. */
export function addSavedAddress(values: AddressFormValues): SavedAddress[] {
  const list = getSavedAddresses();
  const entry: SavedAddress = { ...values, id: makeId(), createdAt: new Date().toISOString() };
  let next = [...list, entry];
  if (entry.isDefault) {
    next = next.map((a) => ({ ...a, isDefault: a.id === entry.id }));
  }
  persist(next);
  return next;
}

/** Update an existing address. If marked default, un-marks all others. */
export function updateSavedAddress(entry: SavedAddress): SavedAddress[] {
  let next = getSavedAddresses().map((a) => (a.id === entry.id ? entry : a));
  if (entry.isDefault) {
    next = next.map((a) => ({ ...a, isDefault: a.id === entry.id }));
  }
  persist(next);
  return next;
}

export function deleteSavedAddress(id: string): SavedAddress[] {
  const next = getSavedAddresses().filter((a) => a.id !== id);
  persist(next);
  return next;
}

/** Make one address the default; all others lose the default flag. */
export function setDefaultAddress(id: string): SavedAddress[] {
  const next = getSavedAddresses().map((a) => ({ ...a, isDefault: a.id === id }));
  persist(next);
  return next;
}

export function getDefaultAddress(): SavedAddress | undefined {
  return getSavedAddresses().find((a) => a.isDefault);
}
