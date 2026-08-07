"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useId,
  useState,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Briefcase,
  Building2,
  Check,
  Home,
  Landmark,
  Loader2,
  MapPin,
  Phone,
  PhoneCall,
  User,
} from "lucide-react";
import { INDIAN_STATES } from "@/constants/indianStates";
import type { AddressFormValues, AddressType } from "@/types/address";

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

  if (!values.phone.trim()) errors.phone = "Mobile number is required";
  else if (!PHONE_RE.test(values.phone.trim()))
    errors.phone = "Enter a valid 10-digit mobile number";

  if (values.altPhone.trim() && !PHONE_RE.test(values.altPhone.trim()))
    errors.altPhone = "Enter a valid 10-digit number";

  if (!values.addressLine.trim()) errors.addressLine = "House no. / building name is required";

  if (!values.locality.trim()) errors.locality = "Road / area / colony is required";

  if (!values.pincode.trim()) errors.pincode = "Pincode is required";
  else if (!PINCODE_RE.test(values.pincode.trim()))
    errors.pincode = "Enter a valid 6-digit pincode";

  if (!values.city.trim()) errors.city = "City is required";

  if (!values.state.trim()) errors.state = "Please select your state";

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
  submitLabel?: string;
  showSubmit?: boolean;
  showSaveCheckbox?: boolean;
  showIsDefaultCheckbox?: boolean;
  submitting?: boolean;
  /** Show the form header (icon + title). Default true. */
  showHeader?: boolean;
};

const ADDRESS_TYPE_OPTIONS: {
  value: AddressType;
  label: string;
  timing: string;
  icon: typeof Home;
  bg: string;
  iconColor: string;
  ring: string;
}[] = [
  {
    value: "home",
    label: "Home",
    timing: "Delivery 8 AM – 8 PM",
    icon: Home,
    bg: "bg-amber-50",
    iconColor: "text-amber-600",
    ring: "ring-amber-500",
  },
  {
    value: "work",
    label: "Work / Office",
    timing: "Delivery 10 AM – 6 PM",
    icon: Briefcase,
    bg: "bg-sky-50",
    iconColor: "text-sky-600",
    ring: "ring-sky-500",
  },
];

const AddressForm = forwardRef<AddressFormHandle, Props>(function AddressForm(
  {
    initialValues,
    onChange,
    onSubmit,
    submitLabel = "Save Address",
    showSubmit = true,
    showSaveCheckbox = true,
    showIsDefaultCheckbox = true,
    submitting = false,
    showHeader = true,
  },
  ref
) {
  const uid = useId();
  const [values, setValues] = useState<AddressFormValues>({
    ...EMPTY_ADDRESS_VALUES,
    ...initialValues,
  });
  const [errors, setErrors] = useState<Errors>({});

  // Sync when initialValues change externally (e.g. async profile prefill in checkout)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional external-prop sync
    setValues((prev) => ({ ...prev, ...initialValues }));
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

  const inputClass = (hasError?: boolean) =>
    `w-full rounded-xl border py-3.5 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-all duration-200 bg-white ${
      hasError
        ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-4 focus:ring-red-100"
        : "border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-50"
    }`;

  const selectClass = (hasError?: boolean) =>
    `w-full rounded-xl border py-3.5 pl-4 pr-10 text-sm text-gray-900 outline-none transition-all duration-200 appearance-none bg-white cursor-pointer ${
      hasError
        ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-4 focus:ring-red-100"
        : "border-gray-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-50"
    }`;

  const onlyDigits = (value: string, max: number) => value.replace(/\D/g, "").slice(0, max);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      {showHeader && (
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-lg shadow-orange-500/25">
            <MapPin size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-gray-900">Delivery Address</h2>
            <p className="text-gray-500 text-sm">Where should we send your order?</p>
          </div>
        </div>
      )}

      {/* ── Contact details ─────────────────────────────────────── */}
      <section>
        <SectionLabel step="1" title="Contact Details" subtitle="Who should we reach for delivery?" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field
            label="Full Name"
            icon={User}
            error={errors.fullName}
            required
            uid={uid}
            name="fullName"
          >
            <input
              type="text"
              value={values.fullName}
              onChange={(e) => setField("fullName", e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              autoComplete="name"
              className={inputClass(!!errors.fullName)}
            />
          </Field>

          <Field
            label="Phone Number"
            icon={Phone}
            error={errors.phone}
            required
            uid={uid}
            name="phone"
            hint="10-digit mobile number"
          >
            <input
              type="tel"
              inputMode="numeric"
              value={values.phone}
              onChange={(e) => setField("phone", onlyDigits(e.target.value, 10))}
              placeholder="98765 43210"
              autoComplete="tel"
              className={inputClass(!!errors.phone)}
            />
          </Field>

          <Field label="Alternate Phone" icon={PhoneCall} error={errors.altPhone} uid={uid} name="altPhone" optional>
            <input
              type="tel"
              inputMode="numeric"
              value={values.altPhone}
              onChange={(e) => setField("altPhone", onlyDigits(e.target.value, 10))}
              placeholder="Optional — another mobile number"
              autoComplete="tel"
              className={inputClass(!!errors.altPhone)}
            />
          </Field>
        </div>
      </section>

      {/* ── Address details ─────────────────────────────────────── */}
      <section>
        <SectionLabel step="2" title="Address Details" subtitle="Tell us exactly where to deliver" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field
            label="House No. / Building Name"
            icon={Building2}
            error={errors.addressLine}
            required
            uid={uid}
            name="addressLine"
          >
            <input
              type="text"
              value={values.addressLine}
              onChange={(e) => setField("addressLine", e.target.value)}
              placeholder="Flat 101, Shivaji Residency"
              autoComplete="address-line1"
              className={inputClass(!!errors.addressLine)}
            />
          </Field>

          <Field
            label="Road / Area / Colony"
            icon={MapPin}
            error={errors.locality}
            required
            uid={uid}
            name="locality"
          >
            <input
              type="text"
              value={values.locality}
              onChange={(e) => setField("locality", e.target.value)}
              placeholder="MG Road, Sector 15"
              autoComplete="address-line2"
              className={inputClass(!!errors.locality)}
            />
          </Field>

          <Field label="Landmark" icon={Landmark} error={errors.landmark} uid={uid} name="landmark" optional>
            <input
              type="text"
              value={values.landmark}
              onChange={(e) => setField("landmark", e.target.value)}
              placeholder="Near City Mall / Metro Station"
              className={inputClass(!!errors.landmark)}
            />
          </Field>

          <Field
            label="Pincode"
            icon={Home}
            error={errors.pincode}
            required
            uid={uid}
            name="pincode"
            hint="6-digit postal code"
          >
            <input
              type="tel"
              inputMode="numeric"
              value={values.pincode}
              onChange={(e) => setField("pincode", onlyDigits(e.target.value, 6))}
              placeholder="110001"
              autoComplete="postal-code"
              className={inputClass(!!errors.pincode)}
            />
          </Field>

          <Field label="City" icon={Building2} error={errors.city} required uid={uid} name="city">
            <input
              type="text"
              value={values.city}
              onChange={(e) => setField("city", e.target.value)}
              placeholder="New Delhi"
              autoComplete="address-level2"
              className={inputClass(!!errors.city)}
            />
          </Field>

          <Field label="State" icon={MapPin} error={errors.state} required uid={uid} name="state">
            <div className="relative">
              <select
                value={values.state}
                onChange={(e) => setField("state", e.target.value)}
                className={`${selectClass(!!errors.state)} ${values.state ? "text-gray-900" : "text-gray-400"}`}
              >
                <option value="" disabled>
                  Select state
                </option>
                {INDIAN_STATES.map((state) => (
                  <option key={state} value={state} className="text-gray-900">
                    {state}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </div>
          </Field>
        </div>
      </section>

      {/* ── Address type ────────────────────────────────────────── */}
      <section>
        <SectionLabel step="3" title="Address Type" subtitle="Pick a tag — it helps us plan your delivery" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {ADDRESS_TYPE_OPTIONS.map((opt) => {
            const selected = values.addressType === opt.value;
            const Icon = opt.icon;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setField("addressType", opt.value)}
                aria-pressed={selected}
                className={`relative text-left rounded-2xl border-2 p-5 transition-all duration-300 outline-none group overflow-hidden ${
                  selected
                    ? "border-transparent ring-2 shadow-lg bg-white"
                    : "border-gray-100 bg-white hover:border-gray-200 hover:shadow-md"
                } ${selected ? opt.ring : ""}`}
              >
                {selected && (
                  <motion.div
                    layoutId={`addr-type-glow-${uid}`}
                    className={`absolute inset-0 ${opt.bg} opacity-50`}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-4">
                  <div
                    className={`p-3 rounded-xl ${opt.bg} transition-transform duration-300 group-hover:scale-105`}
                  >
                    <Icon size={22} className={opt.iconColor} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-gray-900 text-base">{opt.label}</p>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">{opt.timing}</p>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                      selected ? "border-orange-600 bg-orange-600" : "border-gray-300 bg-white"
                    }`}
                  >
                    {selected && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                        <Check size={13} strokeWidth={3.5} className="text-white" />
                      </motion.span>
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Preferences ─────────────────────────────────────────── */}
      {(showIsDefaultCheckbox || showSaveCheckbox) && (
        <section className="rounded-2xl border border-gray-100 bg-gray-50/60 p-5 space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Preferences</p>

          {showIsDefaultCheckbox && (
            <CheckRow
              checked={values.isDefault}
              onChange={(checked) => setField("isDefault", checked)}
              title="Make this my default address"
              description="Pre-selected next time you checkout"
            />
          )}

          {showSaveCheckbox && (
            <CheckRow
              checked={values.saveAddress}
              onChange={(checked) => setField("saveAddress", checked)}
              title="Save this address for future orders"
              description="Quickly reuse it from your address book"
            />
          )}
        </section>
      )}

      {showSubmit && (
        <motion.button
          type="submit"
          disabled={submitting}
          whileHover={submitting ? undefined : { scale: 1.01 }}
          whileTap={submitting ? undefined : { scale: 0.98 }}
          className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 rounded-xl font-black text-base transition-all shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Check size={18} strokeWidth={3} />
              {submitLabel}
            </>
          )}
        </motion.button>
      )}
    </form>
  );
});

function SectionLabel({ step, title, subtitle }: { step: string; title: string; subtitle: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[11px] font-black text-white">
        {step}
      </span>
      <div>
        <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider">{title}</h3>
        <p className="text-xs text-gray-400 font-medium">{subtitle}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  icon: Icon,
  error,
  required,
  optional,
  hint,
  uid,
  name,
  children,
}: {
  label: string;
  icon: typeof User;
  error?: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  uid: string;
  name: string;
  children: React.ReactNode;
}) {
  const inputId = `${uid}-${name}`;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={inputId} className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {optional && <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Optional</span>}
      </div>
      <div className="relative">
        <Icon
          size={18}
          className={`absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${
            error ? "text-red-400" : "text-gray-400"
          }`}
        />
        {children}
      </div>
      <AnimatePresence mode="wait">
        {error ? (
          <motion.p
            key="error"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="flex items-center gap-1.5 text-xs font-semibold text-red-500 ml-1"
          >
            <AlertCircle size={13} />
            {error}
          </motion.p>
        ) : hint ? (
          <motion.p
            key="hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-[11px] text-gray-400 ml-1"
          >
            {hint}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function CheckRow({
  checked,
  onChange,
  title,
  description,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-start gap-3 text-left group"
    >
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all duration-200 ${
          checked
            ? "border-orange-600 bg-orange-600"
            : "border-gray-300 bg-white group-hover:border-orange-400"
        }`}
      >
        <AnimatePresence>
          {checked && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <Check size={13} strokeWidth={3.5} className="text-white" />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span>
        <span className={`block text-sm font-bold transition-colors ${checked ? "text-gray-900" : "text-gray-700"}`}>
          {title}
        </span>
        <span className="block text-xs text-gray-500 mt-0.5">{description}</span>
      </span>
    </button>
  );
}

export default AddressForm;
