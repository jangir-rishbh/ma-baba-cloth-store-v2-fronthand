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
  serviceabilityMode?: string;
  zoneId?: number | null;
  zoneName?: string;
  locationLabel?: string;
  message: string;
  minDays?: number | null;
  maxDays?: number | null;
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
  deliveryNote?: string | null;
};

export type PublicDeliveryConfig = {
  serviceabilityMode: string;
  warehouseCity: string;
  warehouseState: string;
  defaultMinDays: number;
  defaultMaxDays: number;
  dispatchCutoffHour: number;
  skipSundays?: boolean;
  baseShippingFee: number;
  freeDeliveryMinOrder: number;
  freeDeliveryMinQty: number;
  codEnabled: boolean;
  codMaxAmount: number;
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

export function formatDeliveryDateLabel(
  shipment?: {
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
  if (!createdAtIso) return "3–5 business days";
  const base = new Date(createdAtIso);
  if (isNaN(base.getTime())) return "3–5 business days";
  base.setDate(base.getDate() + 4);
  return base.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
