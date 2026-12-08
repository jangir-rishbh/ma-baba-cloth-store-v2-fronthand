import { request } from "@/lib/api";

export type DeliveryCheckParams = {
  pincode?: string;
  city?: string;
  state?: string;
  productIds?: Array<number | string>;
  subtotal?: number;
  totalQty?: number;
};

export type DeliveryCheckResult = {
  serviceable: boolean;
  courier?: string;
  statusCode?: string;
  remarks?: string;
  dateSource?: string;
  warehousePincode?: string;
  dispatchHandlingDays?: number;
  expectedDispatchDate?: string;
  expectedDispatchLabel?: string;
  mot?: string;
  tatDays?: number | null;
  pincode?: string;
  city?: string;
  stateCode?: string;
  zoneId?: number | null;
  zoneName?: string;
  locationLabel?: string;
  message: string;
  minDays?: number | null;
  maxDays?: number | null;
  deliveryDays?: number;
  skipSundays?: boolean;
  estimatedDelivery?: string | null;
  estimatedDeliveryStart?: string | null;
  estimatedDeliveryRange?: string | null;
  cutoffApplied?: boolean;
  dispatchDays?: number;
  shippingFee: number;
  isFreeDelivery: boolean;
  freeDeliveryMinQty?: number | null;
  isExpress?: boolean;
  codAvailable: boolean;
  codFee?: number;
  codUnavailableReason?: string | null;
  prepaidAvailable?: boolean;
  isOda?: boolean;
  deliveryNote?: string | null;
};

export type PublicDeliveryConfig = {
  courier?: string;
  delhiveryEnvironment?: string;
  serviceabilityMode?: string;
  warehouseCity: string;
  warehouseState: string;
  warehousePincode?: string;
  deliveryDateMode?: 'delhivery_tat' | 'manual_days' | string;
  delhiveryMot?: 'S' | 'E' | 'N' | string;
  dispatchHandlingDays?: number;
  deliveryDays?: number;
  defaultMinDays?: number;
  defaultMaxDays?: number;
  dispatchCutoffHour?: number;
  skipSundays?: boolean;
  baseShippingFee: number;
  freeDeliveryMinOrder: number;
  freeDeliveryMinQty: number;
  codEnabled: boolean;
  codMaxAmount?: number;
  codFee: number;
  respectProductFreeShipping?: boolean;
  unserviceableMessage?: string;
  activeZonesCount?: number;
};

let _cachedConfig: PublicDeliveryConfig | null = null;
let _cachedConfigAt = 0;
let _inflightConfig: Promise<PublicDeliveryConfig | null> | null = null;
const CONFIG_CACHE_TTL_MS = 30_000;

export async function fetchPublicDeliveryConfig(
  forceRefresh = false
): Promise<PublicDeliveryConfig | null> {
  const now = Date.now();
  if (!forceRefresh && _cachedConfig && now - _cachedConfigAt < CONFIG_CACHE_TTL_MS) {
    return _cachedConfig;
  }
  if (!forceRefresh && _inflightConfig) {
    return _inflightConfig;
  }
  _inflightConfig = request<PublicDeliveryConfig>("/delivery/config", { method: "GET" })
    .then((res) => {
      if (res.success && res.data) {
        _cachedConfig = res.data;
        _cachedConfigAt = Date.now();
        return res.data;
      }
      return _cachedConfig;
    })
    .catch(() => _cachedConfig)
    .finally(() => {
      _inflightConfig = null;
    });
  return _inflightConfig;
}

export async function checkDeliveryServiceability(
  params: DeliveryCheckParams
): Promise<DeliveryCheckResult> {
  const cleanPin = String(params.pincode || "").replace(/\D/g, "").slice(0, 6);
  const res = await request<DeliveryCheckResult>("/delivery/check", {
    method: "POST",
    body: JSON.stringify({
      pincode: cleanPin,
      city: (params.city || "").trim(),
      state: (params.state || "").trim(),
      productIds: (params.productIds || [])
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id) && id > 0),
      subtotal: Number(params.subtotal || 0),
      totalQty: Number(params.totalQty || 1),
    }),
  });

  if (!res.success || !res.data) {
    throw new Error(res.message || "Unable to verify delivery serviceability.");
  }
  return res.data;
}

export function computeSingleDeliveryDateLabel(
  days = 7,
  skipSundays = false,
  fromDate: Date = new Date(),
  includeYear = true
): string {
  const safeDays = Math.max(1, Math.round(Number(days) || 7));
  const curr = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
  let remaining = safeDays;
  while (remaining > 0) {
    curr.setDate(curr.getDate() + 1);
    if (skipSundays && curr.getDay() === 0) {
      continue;
    }
    remaining -= 1;
  }
  return curr.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

export function formatDispatchLabel(
  handlingDays?: number | null,
  serverLabel?: string | null,
  skipSundays = false
): string {
  if (serverLabel && serverLabel.trim()) {
    return serverLabel;
  }
  const safeHandling = Math.max(0, Math.round(Number(handlingDays ?? 1)));
  const dateLabel = computeSingleDeliveryDateLabel(safeHandling, skipSundays, new Date(), false);
  if (safeHandling === 0) {
    return `Same-day dispatch (${dateLabel})`;
  }
  if (safeHandling === 1) {
    return `Dispatched in 24 hours (${dateLabel})`;
  }
  return `Dispatched in ${safeHandling} days (${dateLabel})`;
}

export function formatDeliveryDateLabel(
  shipment?: {
    deliveryDays?: number | null;
    estimatedDelivery?: string | null;
    estimatedDeliveryStart?: string | null;
    estimatedDeliveryRange?: string | null;
  } | null,
  createdAtIso?: string | null
): string {
  if (shipment?.estimatedDeliveryRange) {
    return shipment.estimatedDeliveryRange;
  }
  const target = shipment?.estimatedDelivery;
  if (target) {
    const parsed = new Date(target);
    if (!isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }
    return target;
  }
  const days = Number(shipment?.deliveryDays || 7);
  if (!createdAtIso) return computeSingleDeliveryDateLabel(days, false);
  const base = new Date(createdAtIso);
  if (isNaN(base.getTime())) return computeSingleDeliveryDateLabel(days, false);
  return computeSingleDeliveryDateLabel(days, false, base, true);
}
