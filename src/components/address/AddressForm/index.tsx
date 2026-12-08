"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useId,
  useState,
} from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Building2,
  Home,
  Loader2,
  Search,
  Crosshair,
  Plus,
  ArrowLeft,
} from "lucide-react";
import { INDIAN_STATES } from "@/constants/indianStates";
import { checkDeliveryServiceability, type DeliveryCheckResult } from "@/lib/delivery";
import type { AddressFormValues } from "@/types/address";

export const EMPTY_ADDRESS_VALUES: AddressFormValues = {
  fullName: "",
  phone: "",
  altPhone: "",
  addressLine: "",
  locality: "",
  landmark: "",
  pincode: "",
  city: "",
  state: "",
  addressType: "home",
  isDefault: false,
  saveAddress: true,
};

type Errors = Partial<Record<keyof AddressFormValues, string>>;

const PHONE_RE = /^[6-9]\d{9}$/;
const PINCODE_RE = /^\d{6}$/;

function validate(values: AddressFormValues): Errors {
  const errors: Errors = {};

  if (!values.fullName.trim()) errors.fullName = "Full name is required";
  else if (values.fullName.trim().length < 2) errors.fullName = "Name is too short";

  if (!values.phone.trim()) errors.phone = "Phone number is required";
  else if (!PHONE_RE.test(values.phone.trim()))
    errors.phone = "Enter a valid 10-digit mobile number";

  if (values.altPhone?.trim() && !PHONE_RE.test(values.altPhone.trim()))
    errors.altPhone = "Enter a valid 10-digit mobile number";

  if (!values.pincode.trim()) errors.pincode = "Pincode is required";
  else if (!PINCODE_RE.test(values.pincode.trim()))
    errors.pincode = "Enter a valid 6-digit pincode";

  if (!values.state.trim()) errors.state = "State is required";

  if (!values.city.trim()) errors.city = "City is required";

  if (!values.addressLine.trim()) errors.addressLine = "House No., Building Name is required";

  if (!values.locality.trim()) errors.locality = "Road name, Area, Colony is required";

  return errors;
}

export type AddressFormHandle = {
  validate: () => boolean;
  getValues: () => AddressFormValues;
  reset: (values?: Partial<AddressFormValues>) => void;
};

type Props = {
  initialValues?: Partial<AddressFormValues>;
  onChange?: (values: AddressFormValues) => void;
  onSubmit?: (values: AddressFormValues) => void;
  onCancel?: () => void;
  submitLabel?: string;
  showSubmit?: boolean;
  showSaveCheckbox?: boolean;
  showIsDefaultCheckbox?: boolean;
  submitting?: boolean;
  /** Show the form header bar (blue header with back arrow). Default false. */
  showHeader?: boolean;
  title?: string;
  /** Show "Use my location" button. Default true. */
  showUseMyLocation?: boolean;
};

const AddressForm = forwardRef<AddressFormHandle, Props>(function AddressForm(
  {
    initialValues,
    onChange,
    onSubmit,
    onCancel,
    submitLabel = "Save Address",
    showSubmit = true,
    showSaveCheckbox = false,
    showIsDefaultCheckbox = true,
    submitting = false,
    showHeader = false,
    title = "Add delivery address",
    showUseMyLocation = true,
  },
  ref
) {
  const uid = useId();
  const [values, setValues] = useState<AddressFormValues>({
    ...EMPTY_ADDRESS_VALUES,
    ...initialValues,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [serviceCheck, setServiceCheck] = useState<DeliveryCheckResult | null>(null);
  const [checkingService, setCheckingService] = useState(false);

  // Expandable sections
  const [showAltPhone, setShowAltPhone] = useState(Boolean(initialValues?.altPhone));
  const [showLandmark, setShowLandmark] = useState(Boolean(initialValues?.landmark));

  useEffect(() => {
    const cleanPin = values.pincode.replace(/\D/g, "");
    const cleanCity = values.city.trim();
    const cleanState = values.state.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setServiceCheck(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setCheckingService(true);
      try {
        const res = await checkDeliveryServiceability({
          pincode: cleanPin,
          city: cleanCity,
          state: cleanState,
        });
        if (!cancelled) setServiceCheck(res);
      } catch {
        if (!cancelled) setServiceCheck(null);
      } finally {
        if (!cancelled) setCheckingService(false);
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [values.pincode, values.city, values.state]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- external prop sync
    setValues((prev) => ({ ...prev, ...initialValues }));
    if (initialValues?.altPhone) setShowAltPhone(true);
    if (initialValues?.landmark) setShowLandmark(true);
    setErrors({});
  }, [initialValues]);

  const setField = <K extends keyof AddressFormValues>(key: K, value: AddressFormValues[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const clone = { ...prev };
      delete clone[key];
      return clone;
    });
    onChange?.(next);
  };

  useImperativeHandle(
    ref,
    () => ({
      validate: () => {
        const errs = validate(values);
        setErrors(errs);
        return Object.keys(errs).length === 0;
      },
      getValues: () => values,
      reset: (v) => {
        const next = { ...EMPTY_ADDRESS_VALUES, ...v };
        setValues(next);
        setErrors({});
        onChange?.(next);
      },
    }),
    [values, onChange]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length === 0) onSubmit?.(values);
  };

  const onlyDigits = (value: string, max: number) => value.replace(/\D/g, "").slice(0, max);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocError("Unable to retrieve location. Please try again later.");
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18`
          );
          const data = await res.json();
          const addr = data.address || {};
          const next: Partial<AddressFormValues> = {};

          if (addr.postcode) {
            const cleanPin = addr.postcode.replace(/\D/g, "").slice(0, 6);
            if (cleanPin.length === 6) next.pincode = cleanPin;
          }
          if (addr.state) next.state = addr.state;
          if (addr.city || addr.town || addr.city_district || addr.county) {
            next.city = addr.city || addr.town || addr.city_district || addr.county;
          }
          if (addr.road) {
            next.locality = addr.road;
          } else if (addr.suburb || addr.neighbourhood) {
            next.locality = addr.suburb || addr.neighbourhood;
          }
          if (addr.building || addr.house_number) {
            next.addressLine = [addr.house_number, addr.building].filter(Boolean).join(", ");
          }

          setValues((prev) => {
            const merged = { ...prev, ...next };
            setErrors({});
            onChange?.(merged);
            return merged;
          });
        } catch {
          setLocError("Unable to retrieve location. Please try again later.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocError("Unable to retrieve location. Please try again later.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm">
      {/* ── Optional Header Bar (Like Screenshot) ────────────────── */}
      {showHeader && (
        <div className="bg-[#2874f0] text-white px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                aria-label="Back"
                className="p-1 hover:bg-white/10 rounded-full transition-colors"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
              ⚡
            </div>
            <h2 className="text-sm font-bold">{title}</h2>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="p-4 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {/* Left Column: Contact Details & Preferences */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Contact Details
            </h3>

            {/* Full Name */}
            <div className="relative">
              <OutlineInput
                id={`${uid}-fullName`}
                label="Full Name (Required) *"
                value={values.fullName}
                onChange={(e) => setField("fullName", e.target.value)}
                error={errors.fullName}
                autoComplete="name"
              />
            </div>

            {/* Phone Number */}
            <div className="relative">
              <OutlineInput
                id={`${uid}-phone`}
                label="Phone number (Required) *"
                value={values.phone}
                onChange={(e) => setField("phone", onlyDigits(e.target.value, 10))}
                error={errors.phone}
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
              />
            </div>

            {/* + Add Alternate Phone Number */}
            <div>
              {!showAltPhone ? (
                <button
                  type="button"
                  onClick={() => setShowAltPhone(true)}
                  className="text-[#2874f0] hover:text-blue-700 font-semibold text-xs sm:text-sm flex items-center gap-1 transition-colors"
                >
                  <Plus size={15} />
                  Add Alternate Phone Number
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="relative pt-1"
                >
                  <OutlineInput
                    id={`${uid}-altPhone`}
                    label="Alternate Phone Number (Optional)"
                    value={values.altPhone}
                    onChange={(e) => setField("altPhone", onlyDigits(e.target.value, 10))}
                    error={errors.altPhone}
                    type="tel"
                    inputMode="numeric"
                  />
                </motion.div>
              )}
            </div>

            {/* ── Type of address (Home / Work) ────────────────────────── */}
            <div className="pt-2">
              <p className="text-xs font-bold text-slate-700 mb-2">Type of address</p>
              <div className="flex items-center gap-3">
                {/* Home Option */}
                <button
                  type="button"
                  onClick={() => setField("addressType", "home")}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 text-xs transition-all ${
                    values.addressType === "home"
                      ? "border-orange-500 bg-orange-50 text-orange-700 font-black shadow-xs ring-2 ring-orange-500/10"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 font-semibold"
                  }`}
                >
                  <Home size={15} className={values.addressType === "home" ? "text-orange-600" : "text-slate-500"} />
                  Home
                </button>

                {/* Work / Office Option */}
                <button
                  type="button"
                  onClick={() => setField("addressType", "work")}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 text-xs transition-all ${
                    values.addressType === "work"
                      ? "border-sky-500 bg-sky-50 text-sky-700 font-black shadow-xs ring-2 ring-sky-500/10"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 font-semibold"
                  }`}
                >
                  <Building2 size={15} className={values.addressType === "work" ? "text-sky-600" : "text-slate-500"} />
                  Work / Office
                </button>
              </div>
            </div>

            {/* Checkbox preferences (Default / Save) */}
            {(showIsDefaultCheckbox || showSaveCheckbox) && (
              <div className="pt-2 space-y-2">
                {showIsDefaultCheckbox && (
                  <label className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={values.isDefault}
                      onChange={(e) => setField("isDefault", e.target.checked)}
                      className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 border-slate-300"
                    />
                    Make this my default delivery address
                  </label>
                )}
                {showSaveCheckbox && (
                  <label className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer font-medium">
                    <input
                      type="checkbox"
                      checked={values.saveAddress}
                      onChange={(e) => setField("saveAddress", e.target.checked)}
                      className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 border-slate-300"
                    />
                    Save this address for future orders
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Address Location Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Address Location
            </h3>

            {/* Pincode & Use My Location Row */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className={showUseMyLocation ? "sm:col-span-6" : "sm:col-span-12"}>
                <OutlineInput
                  id={`${uid}-pincode`}
                  label="Pincode (Required) *"
                  value={values.pincode}
                  onChange={(e) => setField("pincode", onlyDigits(e.target.value, 6))}
                  error={errors.pincode}
                  type="tel"
                  inputMode="numeric"
                />
              </div>

              {showUseMyLocation && (
                <div className="sm:col-span-6">
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    disabled={locating}
                    className="w-full h-[44px] bg-[#2874f0] hover:bg-blue-600 disabled:opacity-70 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all"
                  >
                    {locating ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Locating...
                      </>
                    ) : (
                      <>
                        <Crosshair size={15} />
                        Use my location
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Location Error Message */}
            {locError && (
              <p className="text-red-500 text-xs sm:text-sm font-medium flex items-center gap-1.5">
                <AlertCircle size={15} className="shrink-0" />
                {locError}
              </p>
            )}

            {/* Live Serviceability Warning / Confirmation */}
            {checkingService && (
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Loader2 size={13} className="animate-spin text-orange-500" />
                Checking delivery availability for this location...
              </p>
            )}
            {!checkingService && serviceCheck && (
              <div
                className={`rounded-xl px-3 py-2.5 text-xs font-semibold flex items-start gap-2 border ${
                  serviceCheck.serviceable
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-rose-50 text-rose-800 border-rose-200"
                }`}
              >
                {serviceCheck.serviceable ? (
                  <CheckCircle2 size={15} className="shrink-0 text-emerald-600 mt-0.5" />
                ) : (
                  <AlertCircle size={15} className="shrink-0 text-rose-600 mt-0.5" />
                )}
                <div>
                  <p>
                    {serviceCheck.serviceable
                      ? `Eligible · Delivery available${serviceCheck.city ? ` (${serviceCheck.city})` : ""} · Delivery by ${serviceCheck.estimatedDeliveryRange}`
                      : serviceCheck.message}
                  </p>
                  {serviceCheck.serviceable ? (
                    <p className="text-[11px] font-medium mt-0.5 opacity-90">
                      Free Delivery ·{" "}
                      {serviceCheck.codAvailable
                        ? Number(serviceCheck.codFee || 0) > 0
                          ? `Cash on Delivery available (+₹${serviceCheck.codFee} fee)`
                          : "Cash on Delivery available"
                        : "No Cash on Delivery (Prepaid Only)"}
                    </p>
                  ) : (
                    <p className="text-[11px] font-medium mt-0.5 opacity-90">
                      You can save this address, or enter a serviceable pincode to place an order.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* State & City Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* State */}
              <div className="relative">
                <label
                  htmlFor={`${uid}-state`}
                  className={`absolute -top-2.5 left-3 bg-white px-1 text-xs font-medium transition-colors z-10 ${
                    errors.state ? "text-red-500" : "text-gray-500"
                  }`}
                >
                  State (Required) *
                </label>
                <div className="relative">
                  <select
                    id={`${uid}-state`}
                    value={values.state}
                    onChange={(e) => setField("state", e.target.value)}
                    className={`w-full h-[44px] px-3 bg-white border rounded-xl text-xs sm:text-sm text-slate-900 outline-none transition-all appearance-none cursor-pointer ${
                      errors.state
                        ? "border-red-400 focus:border-red-500 ring-2 ring-red-500/10"
                        : "border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 hover:border-slate-400"
                    }`}
                  >
                    <option value="" disabled>
                      Select State
                    </option>
                    {INDIAN_STATES.map((state) => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </div>
                {errors.state && <p className="text-red-500 text-xs mt-1 ml-1">{errors.state}</p>}
              </div>

              {/* City */}
              <div className="relative">
                <OutlineInput
                  id={`${uid}-city`}
                  label="City (Required) *"
                  value={values.city}
                  onChange={(e) => setField("city", e.target.value)}
                  error={errors.city}
                  rightIcon={<Search size={16} className="text-gray-400" />}
                />
              </div>
            </div>

            {/* House No., Building Name */}
            <div>
              <OutlineInput
                id={`${uid}-addressLine`}
                label="House No., Building Name (Required) *"
                value={values.addressLine}
                onChange={(e) => setField("addressLine", e.target.value)}
                error={errors.addressLine}
              />
            </div>

            {/* Road name, Area, Colony */}
            <div>
              <OutlineInput
                id={`${uid}-locality`}
                label="Road name, Area, Colony (Required) *"
                value={values.locality}
                onChange={(e) => setField("locality", e.target.value)}
                error={errors.locality}
                rightIcon={<Search size={16} className="text-gray-400" />}
              />
            </div>

            {/* + Add Nearby Famous Shop/Mall/Landmark */}
            <div>
              {!showLandmark ? (
                <button
                  type="button"
                  onClick={() => setShowLandmark(true)}
                  className="text-[#2874f0] hover:text-blue-700 font-semibold text-xs sm:text-sm flex items-center gap-1 transition-colors"
                >
                  <Plus size={15} />
                  Add Nearby Landmark
                </button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="relative pt-1"
                >
                  <OutlineInput
                    id={`${uid}-landmark`}
                    label="Nearby Landmark (Optional)"
                    value={values.landmark}
                    onChange={(e) => setField("landmark", e.target.value)}
                    error={errors.landmark}
                  />
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* ── Action Buttons ──────────────────────────────────────── */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
          )}

          {showSubmit && (
            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:opacity-70 text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-orange-500/20 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving Address...
                </>
              ) : (
                submitLabel
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
});

/**
 * Outline input field with border-notch floating label (matching user image)
 */
function OutlineInput({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  inputMode,
  autoComplete,
  rightIcon,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  type?: string;
  inputMode?: "text" | "numeric" | "tel" | "search" | "email" | "url";
  autoComplete?: string;
  rightIcon?: React.ReactNode;
}) {
  return (
    <div className="relative">
      <label
        htmlFor={id}
        className={`absolute -top-2.5 left-3 bg-white px-1.5 text-xs font-semibold transition-colors z-10 pointer-events-none ${
          error ? "text-red-500" : "text-slate-500"
        }`}
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <input
          id={id}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          className={`w-full h-[44px] px-3.5 ${
            rightIcon ? "pr-10" : "pr-3.5"
          } bg-white border rounded-xl text-xs sm:text-sm text-slate-900 outline-none transition-all ${
            error
              ? "border-red-400 focus:border-red-500 ring-2 ring-red-500/10"
              : "border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 hover:border-slate-400"
          }`}
        />
        {rightIcon && <div className="absolute right-3.5 pointer-events-none">{rightIcon}</div>}
      </div>
      {error && <p className="text-red-500 text-xs mt-1 ml-1">{error}</p>}
    </div>
  );
}

export default AddressForm;
