"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, AlertCircle, MapPin, Package, Truck, Zap, Loader2 } from "lucide-react";
import { getStoredUser } from "@/lib/auth";
import { resolveDefaultSavedAddress } from "@/lib/addressBook";
import type { SavedAddress } from "@/types/address";
import {
  checkDeliveryServiceability,
  type DeliveryCheckResult,
  type PublicDeliveryConfig,
} from "@/lib/delivery";

interface CartDeliveryInfoProps {
  isFreeDelivery?: boolean;
  shippingFee?: number;
  hasExpress?: boolean;
  productIds?: number[];
  subtotal?: number;
  totalQty?: number;
  deliveryConfig?: PublicDeliveryConfig | null;
  onDeliveryResult?: (res: DeliveryCheckResult | null) => void;
}

export default function CartDeliveryInfo({
  hasExpress = false,
  productIds = [],
  subtotal = 0,
  totalQty = 1,
  deliveryConfig = null,
  onDeliveryResult,
}: CartDeliveryInfoProps) {
  const [defaultAddress, setDefaultAddress] = useState<SavedAddress | null>(null);
  const [addressResolved, setAddressResolved] = useState(false);
  const [checking, setChecking] = useState(false);
  const [pinResult, setPinResult] = useState<DeliveryCheckResult | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);
  const productIdsKey = productIds.join(",");

  const runCheckForAddress = async (addr: SavedAddress) => {
    const clean = String(addr.pincode || "").replace(/\D/g, "").slice(0, 6);
    if (!/^[1-9][0-9]{5}$/.test(clean)) {
      setPinResult(null);
      onDeliveryResult?.(null);
      setPinError("Saved default address has an invalid 6-digit Indian pincode.");
      return;
    }
    setChecking(true);
    setPinError(null);
    try {
      const data = await checkDeliveryServiceability({
        pincode: clean,
        city: addr.city,
        state: addr.state,
        productIds,
        subtotal,
        totalQty,
      });
      setPinResult(data);
      onDeliveryResult?.(data);
    } catch (err) {
      setPinResult(null);
      onDeliveryResult?.(null);
      setPinError(err instanceof Error ? err.message : "Unable to check pincode");
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    let alive = true;
    const user = getStoredUser();
    resolveDefaultSavedAddress(user?.id)
      .then((addr) => {
        if (!alive) return;
        setDefaultAddress(addr);
        setAddressResolved(true);
        if (addr?.pincode) {
          runCheckForAddress(addr);
        } else {
          setPinResult(null);
          onDeliveryResult?.(null);
        }
      })
      .catch(() => {
        if (alive) {
          setDefaultAddress(null);
          setAddressResolved(true);
        }
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, totalQty, productIdsKey]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm shadow-gray-100/60 sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Truck className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-gray-900">Delivery Details</h3>
            <p className="text-xs text-gray-500 truncate">
              {pinResult && !pinResult.serviceable
                ? "Delivery unavailable for saved default address"
                : "Free delivery on all orders"}
            </p>
          </div>
        </div>
        <Link
          href="/addresses"
          className="text-xs font-bold text-orange-600 hover:text-orange-700 shrink-0"
        >
          {defaultAddress ? "Change Address" : "Add Address"}
        </Link>
      </div>

      {/* Saved Default Address Summary */}
      <div className="mb-3 flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50/70 px-3 py-2 text-xs text-gray-700">
        <MapPin className="h-4 w-4 shrink-0 text-orange-600" />
        {!addressResolved ? (
          <span className="flex items-center gap-1.5 text-gray-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-500" />
            Checking saved default address...
          </span>
        ) : defaultAddress ? (
          <span className="font-medium truncate">
            Delivering to{" "}
            <strong className="text-gray-900">
              {defaultAddress.city ? `${defaultAddress.city}, ` : ""}
              {defaultAddress.pincode}
            </strong>
          </span>
        ) : (
          <span className="text-gray-600">
            No default address saved yet — add an address to check your pincode.
          </span>
        )}
      </div>

      {checking && (
        <div className="mb-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium bg-gray-50 text-gray-600 border border-gray-200">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-500" />
          <span>Checking Delhivery availability &amp; delivery date...</span>
        </div>
      )}

      {pinError && (
        <div className="mb-4 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{pinError}</span>
        </div>
      )}

      {!checking && pinResult && (
        <div
          className={`mb-4 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
            pinResult.serviceable
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {pinResult.serviceable ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>
            {pinResult.serviceable
              ? `${pinResult.message} · Free Delivery · ${
                  pinResult.codAvailable
                    ? "Cash on Delivery available"
                    : "No Cash on Delivery (Prepaid Only)"
                }`
              : pinResult.message}
          </span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl bg-gray-50/80 p-3">
          <Package className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-500" />
          <div>
            <p className="text-xs font-semibold text-gray-900">Free Standard Delivery</p>
            <p className="text-[11px] text-gray-500">
              {pinResult?.serviceable && pinResult.estimatedDeliveryRange
                ? `Delivery by ${pinResult.estimatedDeliveryRange}`
                : "Set default address for exact date"}
            </p>
          </div>
        </div>
        <div
          className={`flex items-start gap-3 rounded-xl p-3 ${
            hasExpress ? "bg-amber-50/80 border border-amber-100" : "bg-emerald-50/60"
          }`}
        >
          {hasExpress ? (
            <Zap className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
          ) : (
            <Truck className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" />
          )}
          <div>
            <p className={`text-xs font-semibold ${hasExpress ? "text-amber-900" : "text-emerald-900"}`}>
              {hasExpress ? "Express Dispatch Active" : "Tracked Courier Delivery"}
            </p>
            <p className={`text-[11px] ${hasExpress ? "text-amber-700" : "text-emerald-700"}`}>
              {(() => {
                const d = Number(pinResult?.dispatchHandlingDays ?? deliveryConfig?.dispatchHandlingDays ?? 1);
                if (d <= 0) return "Same-day dispatch";
                if (d === 1) return "Dispatched in 24 hours";
                return `Dispatched in ${d} days`;
              })()}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
