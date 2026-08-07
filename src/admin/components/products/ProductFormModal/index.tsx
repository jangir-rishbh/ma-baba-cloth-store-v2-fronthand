"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  BadgeIndianRupee,
  Bold,
  Boxes,
  Check,
  ChevronDown,
  Eraser,
  Eye,
  FileText,
  Globe,
  Heading2,
  IndianRupee,
  Info,
  Italic,
  KeyRound,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Palette,
  Plus,
  RefreshCw,
  Ruler,
  Save,
  Search,
  Send,
  Sparkles,
  Tags,
  Trash2,
  Truck,
  Underline,
  X,
} from "lucide-react";
import type { ProductVariable } from "@/lib/variables";
import type { VariationFormRow } from "@/types/productVariant";
import VariationTable from "../variations/VariationTable";
import { validateVariationRows } from "@/admin/utils/variationCombinations";
import {
  CATEGORIES,
  CATEGORY_MAP,
  computeDiscount,
  generateProductSku,
  type ProductFormState,
  type StockStatus,
  slugify,
} from "@/admin/types/productForm";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition-colors placeholder:text-slate-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20";

const inputErrorClass =
  "border-rose-300 focus:border-rose-400 focus:ring-rose-500/20";

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

const SECTIONS = [
  {
    id: "basic",
    label: "Basic Information",
    icon: Info,
    hint: "Name, category, brand & status",
  },
  {
    id: "pricing",
    label: "Pricing",
    icon: BadgeIndianRupee,
    hint: "MRP, selling price & discount",
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: Boxes,
    hint: "SKU, stock quantity & alerts",
  },
  {
    id: "variants",
    label: "Product Variants",
    icon: Palette,
    hint: "Colours, sizes & variant images",
  },
  {
    id: "description",
    label: "Description",
    icon: FileText,
    hint: "Highlights, rich text & specs",
  },
  {
    id: "shipping",
    label: "Shipping",
    icon: Truck,
    hint: "Weight, dimensions & class",
  },
  {
    id: "seo",
    label: "SEO",
    icon: Search,
    hint: "Meta title, description & keywords",
  },
  {
    id: "filters",
    label: "Tags & Filters",
    icon: Tags,
    hint: "Tags, fabric & other attributes",
  },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

type SectionErrors = Record<SectionId, string[]>;

function emptyErrors(): SectionErrors {
  return {
    basic: [],
    pricing: [],
    inventory: [],
    variants: [],
    description: [],
    shipping: [],
    seo: [],
    filters: [],
  };
}

function validateForm(
  form: ProductFormState,
  variationRows: VariationFormRow[]
): SectionErrors {
  const errors = emptyErrors();

  if (!form.name.trim()) errors.basic.push("Product name is required.");
  else if (!slugify(form.name))
    errors.basic.push("Product name needs letters/numbers to build a slug.");
  if (!form.slug.trim()) errors.basic.push("Slug is required.");

  const price = Number(form.price);
  const mrp = Number(form.mrp);

  if (form.isVariableProduct) {
    if (mrp < 0) errors.pricing.push("MRP cannot be negative.");
    else if (mrp > 0 && price > 0 && price > mrp)
      errors.pricing.push("Selling price cannot be greater than MRP.");
  } else {
    if (!form.price.trim() || !(price > 0))
      errors.pricing.push("Selling price must be greater than 0.");
    if (mrp < 0) errors.pricing.push("MRP cannot be negative.");
    else if (mrp > 0 && price > mrp)
      errors.pricing.push("Selling price cannot be greater than MRP.");
  }

  if (!form.isVariableProduct) {
    const stock = Number(form.stock);
    if (form.stock.trim() === "" || Number.isNaN(stock) || stock < 0)
      errors.inventory.push("Enter a valid stock quantity (0 or more).");
  }

  if (form.isVariableProduct) {
    const ve = validateVariationRows(variationRows);
    if (ve) errors.variants.push(ve);
  }

  return errors;
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function Field({
  label,
  required,
  hint,
  error,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 flex items-start gap-1 text-xs font-medium text-rose-600">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}

function SectionCard({
  id,
  title,
  hint,
  icon: Icon,
  open,
  onToggle,
  errors,
  badge,
  children,
}: {
  id: SectionId;
  title: string;
  hint: string;
  icon: ComponentType<{ className?: string }>;
  open: boolean;
  onToggle: () => void;
  errors: string[];
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  const hasErrors = errors.length > 0;
  return (
    <section
      id={`pf-section-${id}`}
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm scroll-mt-4"
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-violet-50/40"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
              hasErrors
                ? "bg-rose-50 text-rose-600"
                : "bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-700"
            }`}
          >
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-slate-900">
              {title}
            </h3>
            <p className="truncate text-xs text-slate-400">{hint}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {hasErrors ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 ring-1 ring-inset ring-rose-200">
              <AlertTriangle className="h-3 w-3" />
              {errors.length}
            </span>
          ) : (
            badge ?? null
          )}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-slate-100 px-5 py-5">
              {children}
            </div>
            {hasErrors && (
              <div className="space-y-1.5 border-t border-rose-100 bg-rose-50/60 px-5 py-3">
                {errors.map((e, i) => (
                  <p
                    key={i}
                    className="flex items-start gap-1.5 text-xs font-medium text-rose-600"
                  >
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                    {e}
                  </p>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function StatusSegmented({
  value,
  onChange,
}: {
  value: ProductFormState["status"];
  onChange: (v: ProductFormState["status"]) => void;
}) {
  const opts: { id: ProductFormState["status"]; label: string }[] = [
    { id: "draft", label: "Draft" },
    { id: "published", label: "Published" },
  ];
  return (
    <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1">
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
            value === o.id
              ? "bg-white text-violet-700 shadow-sm"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function StockStatusSelect({
  value,
  onChange,
}: {
  value: StockStatus;
  onChange: (v: StockStatus) => void;
}) {
  const opts: { id: StockStatus; label: string; dot: string }[] = [
    { id: "in_stock", label: "In Stock", dot: "bg-emerald-500" },
    { id: "out_of_stock", label: "Out of Stock", dot: "bg-rose-500" },
    { id: "pre_order", label: "Pre Order", dot: "bg-amber-500" },
  ];
  return (
    <div className="grid grid-cols-3 gap-2">
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-semibold transition ${
            value === o.id
              ? "border-violet-500 bg-violet-50 text-violet-700 ring-2 ring-violet-500/20"
              : "border-slate-200 bg-white text-slate-500 hover:border-violet-300 hover:text-slate-700"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${o.dot}`} />
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ListEditor({
  items,
  onChange,
  placeholder,
  addLabel = "Add item",
  max = 12,
}: {
  items: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
  addLabel?: string;
  max?: number;
}) {
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet-50 text-[10px] font-bold text-violet-600">
            {i + 1}
          </span>
          <input
            value={item}
            onChange={(e) =>
              onChange(items.map((x, j) => (j === i ? e.target.value : x)))
            }
            placeholder={placeholder}
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => onChange(items.filter((_, j) => j !== i))}
            className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            title="Remove"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      {items.length < max && (
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-dashed border-violet-200 bg-violet-50/50 px-4 py-2 text-xs font-semibold text-violet-600 transition hover:border-violet-400 hover:bg-violet-100"
        >
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </button>
      )}
    </div>
  );
}

function KeyValueEditor({
  pairs,
  onChange,
}: {
  pairs: { key: string; value: string }[];
  onChange: (next: { key: string; value: string }[]) => void;
}) {
  return (
    <div className="space-y-2">
      {pairs.map((p, i) => (
        <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
          <input
            value={p.key}
            onChange={(e) =>
              onChange(pairs.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))
            }
            placeholder="Label (e.g. Fabric)"
            className={inputClass}
          />
          <input
            value={p.value}
            onChange={(e) =>
              onChange(pairs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))
            }
            placeholder="Value (e.g. Pure Cotton)"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => onChange(pairs.filter((_, j) => j !== i))}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
            title="Remove"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...pairs, { key: "", value: "" }])}
        className="inline-flex items-center gap-1.5 rounded-xl border-2 border-dashed border-violet-200 bg-violet-50/50 px-4 py-2 text-xs font-semibold text-violet-600 transition hover:border-violet-400 hover:bg-violet-100"
      >
        <Plus className="h-3.5 w-3.5" />
        Add specification
      </button>
    </div>
  );
}

function TagInput({
  tags,
  onChange,
  placeholder,
}: {
  tags: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");
  const add = (value?: string) => {
    const t = (value ?? draft).trim().toLowerCase();
    if (t && !tags.includes(t)) onChange([...tags, t]);
    setDraft("");
  };
  return (
    <div
      className={`${inputClass} flex flex-wrap items-center gap-1.5 px-2 py-2`}
    >
      {tags.map((t) => (
        <span
          key={t}
          className="inline-flex items-center gap-1 rounded-lg bg-violet-100 px-2 py-1 text-xs font-semibold text-violet-700"
        >
          {t}
          <button
            type="button"
            onClick={() => onChange(tags.filter((x) => x !== t))}
            className="text-violet-400 transition hover:text-rose-500"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !draft && tags.length) {
            onChange(tags.slice(0, -1));
          }
        }}
        onBlur={() => add()}
        placeholder={tags.length ? "" : placeholder}
        className="min-w-[120px] flex-1 border-0 bg-transparent p-0 text-sm text-slate-900 outline-none placeholder:text-slate-400"
      />
    </div>
  );
}

function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mounted = useRef(false);

  // Set initial content once (contentEditable is uncontrolled afterwards)
  useEffect(() => {
    if (!mounted.current) {
      if (ref.current && ref.current.innerHTML !== value) {
        ref.current.innerHTML = value;
      }
      mounted.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function exec(cmd: string, arg?: string) {
    document.execCommand(cmd, false, arg);
    onChange(ref.current?.innerHTML ?? "");
    ref.current?.focus();
  }

  const btn =
    "flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-violet-100 hover:text-violet-700";

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-500/20">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-100 bg-slate-50/70 px-2 py-1.5">
        <button
          type="button"
          className={btn}
          title="Bold"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("bold")}
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={btn}
          title="Italic"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("italic")}
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={btn}
          title="Underline"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("underline")}
        >
          <Underline className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <button
          type="button"
          className={btn}
          title="Heading"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("formatBlock", "h2")}
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={btn}
          title="Bullet list"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("insertUnorderedList")}
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={btn}
          title="Numbered list"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("insertOrderedList")}
        >
          <ListOrdered className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={btn}
          title="Link"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            const url = window.prompt("Enter link URL (https://…)");
            if (url) exec("createLink", url);
          }}
        >
          <Link2 className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <button
          type="button"
          className={btn}
          title="Clear formatting"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("removeFormat")}
        >
          <Eraser className="h-4 w-4" />
        </button>
      </div>
      <div
        ref={ref}
        contentEditable
        onInput={(e) =>
          onChange((e.currentTarget as HTMLDivElement).innerHTML)
        }
        data-placeholder="Write the full product description…"
        className="rte-content min-h-[200px] px-4 py-3 text-sm leading-relaxed text-slate-800 outline-none [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-slate-900 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_p:last-child]:mb-0"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Preview                                                             */
/* ------------------------------------------------------------------ */

function getPreviewImage(variationRows: VariationFormRow[]): string | null {
  for (const row of variationRows) {
    for (const slot of row.imageSlots ?? []) {
      if (slot.file) return URL.createObjectURL(slot.file);
      if (slot.url) return slot.url;
    }
  }
  return null;
}

function PreviewModal({
  form,
  variationRows,
  onClose,
}: {
  form: ProductFormState;
  variationRows: VariationFormRow[];
  onClose: () => void;
}) {
  const discount = computeDiscount(form.mrp, form.price);
  const price = Number(form.price) || 0;
  const mrp = Number(form.mrp) || 0;

  const image = getPreviewImage(variationRows);

  // Revoke any blob URL we created for the preview when it closes or changes.
  useEffect(() => {
    return () => {
      if (image && image.startsWith("blob:")) {
        URL.revokeObjectURL(image);
      }
    };
  }, [image]);

  const specs = form.specifications.filter((s) => s.key.trim() && s.value.trim());

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3.5">
          <h4 className="flex items-center gap-2 text-sm font-bold text-white">
            <Eye className="h-4 w-4" /> Product Preview
          </h4>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {/* Hero */}
          <div className="relative h-52 w-full bg-gradient-to-br from-violet-100 to-fuchsia-100">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={form.name || "Product"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-7xl font-bold text-violet-300">
                {(form.name || "P").charAt(0).toUpperCase()}
              </div>
            )}
            <div className="absolute left-3 top-3 flex gap-2">
              {discount > 0 && (
                <span className="rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow">
                  {discount}% OFF
                </span>
              )}
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold text-white shadow ${
                  form.status === "published" ? "bg-emerald-600" : "bg-amber-500"
                }`}
              >
                {form.status === "published" ? "Published" : "Draft"}
              </span>
            </div>
          </div>

          <div className="space-y-5 px-5 py-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-orange-600">
                {CATEGORY_MAP[form.categoryId] ?? "Uncategorized"}
              </p>
              <h3 className="mt-1 text-xl font-black text-slate-900">
                {form.name || "Untitled product"}
              </h3>
              {form.brand && (
                <p className="mt-0.5 text-xs font-semibold text-slate-400">
                  Brand: {form.brand}
                </p>
              )}
              <div className="mt-3 flex items-end gap-2">
                <span className="text-2xl font-black text-slate-900">
                  ₹{price.toLocaleString("en-IN")}
                </span>
                {mrp > price && (
                  <>
                    <span className="pb-0.5 text-sm text-slate-400 line-through">
                      ₹{mrp.toLocaleString("en-IN")}
                    </span>
                    <span className="pb-0.5 text-xs font-bold text-emerald-600">
                      You save ₹{(mrp - price).toLocaleString("en-IN")}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-2">
                {form.stockStatus === "in_stock" ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> In
                    Stock
                  </span>
                ) : form.stockStatus === "pre_order" ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Pre
                    Order
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" /> Out of
                    Stock
                  </span>
                )}
              </div>
            </div>

            {form.shortDescription && (
              <p className="text-sm leading-relaxed text-slate-600">
                {form.shortDescription}
              </p>
            )}

            {form.highlights.length > 0 && (
              <div>
                <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Highlights
                </h5>
                <ul className="space-y-1">
                  {form.highlights.map((h, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-slate-600"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {form.fullDescription && (
              <div>
                <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Description
                </h5>
                {/* Admin-entered HTML, intentionally rendered as-is */}
                <div
                  className="text-sm leading-relaxed text-slate-600 [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-slate-900 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2"
                  dangerouslySetInnerHTML={{ __html: form.fullDescription }}
                />
              </div>
            )}

            {specs.length > 0 && (
              <div>
                <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Specifications
                </h5>
                <div className="overflow-hidden rounded-xl border border-slate-100">
                  {specs.map((s, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between gap-4 px-3 py-2 text-sm ${
                        i % 2 === 0 ? "bg-slate-50/70" : "bg-white"
                      }`}
                    >
                      <span className="font-semibold text-slate-500">{s.key}</span>
                      <span className="text-right font-medium text-slate-700">
                        {s.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(form.washCare.length > 0 || form.packageContents.length > 0) && (
              <div className="grid gap-4 sm:grid-cols-2">
                {form.washCare.length > 0 && (
                  <div>
                    <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Wash Care
                    </h5>
                    <ul className="space-y-1 text-sm text-slate-600">
                      {form.washCare.map((w, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-violet-600">•</span>
                          {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {form.packageContents.length > 0 && (
                  <div>
                    <h5 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Package Contents
                    </h5>
                    <ul className="space-y-1 text-sm text-slate-600">
                      {form.packageContents.map((p, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-violet-600">•</span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {(form.weight || form.length || form.width || form.height) && (
              <div className="flex flex-wrap gap-2">
                {form.weight && (
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    {form.weight} kg
                  </span>
                )}
                {form.length && (
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    {form.length} × {form.width || "?"} × {form.height || "?"} cm
                  </span>
                )}
                {form.shippingClass && (
                  <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
                    {form.shippingClass}
                  </span>
                )}
              </div>
            )}

            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {form.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Main modal                                                          */
/* ------------------------------------------------------------------ */

type ProductFormModalProps = {
  mode: "add" | "edit";
  form: ProductFormState;
  onChange: (next: ProductFormState) => void;
  variationRows: VariationFormRow[];
  onVariationRowsChange: (rows: VariationFormRow[]) => void;
  catalogVariables: ProductVariable[];
  variablesLoading: boolean;
  saving: boolean;
  productName?: string;
  onSaveDraft: () => void;
  onPublish: () => void;
  onClose: () => void;
  showToast: (msg: string) => void;
};

export default function ProductFormModal({
  mode,
  form,
  onChange,
  variationRows,
  onVariationRowsChange,
  catalogVariables,
  variablesLoading,
  saving,
  productName,
  onSaveDraft,
  onPublish,
  onClose,
  showToast,
}: ProductFormModalProps) {
  const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>({
    basic: true,
    pricing: false,
    inventory: false,
    variants: false,
    description: false,
    shipping: false,
    seo: false,
    filters: false,
  });
  const [activeSection, setActiveSection] = useState<SectionId>("basic");
  const [slugTouched, setSlugTouched] = useState(false);
  const [skuTouched, setSkuTouched] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const errors = useMemo(
    () => validateForm(form, variationRows),
    [form, variationRows]
  );
  const errorCount = useMemo(
    () => Object.values(errors).reduce((a, b) => a + b.length, 0),
    [errors]
  );

  const discount = computeDiscount(form.mrp, form.price);
  // Memoized so the auto-generated SKU (random suffix) is stable across renders
  const effectiveSku = useMemo(
    () => form.sku.trim() || generateProductSku(form.name, form.categoryId),
    [form.sku, form.name, form.categoryId]
  );

  function patch(patchObj: Partial<ProductFormState>) {
    onChange({ ...form, ...patchObj });
  }

  function setStringList(
    field: "highlights" | "washCare" | "packageContents" | "tags" | "keywords",
    list: string[]
  ) {
    patch({ [field]: list } as Partial<ProductFormState>);
  }

  function handleNameChange(v: string) {
    const next: ProductFormState = { ...form, name: v };
    if (!slugTouched) next.slug = slugify(v);
    if (!skuTouched) next.sku = generateProductSku(v || form.name, form.categoryId);
    onChange(next);
  }

  function handleCategoryChange(id: number) {
    const next: ProductFormState = { ...form, categoryId: id };
    if (!skuTouched) next.sku = generateProductSku(form.name, id);
    onChange(next);
  }

  function toggleSection(id: SectionId) {
    setActiveSection(id);
    setOpenSections((s) => ({ ...s, [id]: !s[id] }));
  }

  function jumpTo(id: SectionId) {
    setOpenSections((s) => ({ ...s, [id]: true }));
    setActiveSection(id);
    setTimeout(() => {
      document
        .getElementById(`pf-section-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  }

  function handleScroll() {
    const container = scrollRef.current;
    if (!container) return;
    const top = container.getBoundingClientRect().top;
    let current: SectionId = SECTIONS[0].id;
    for (const s of SECTIONS) {
      const el = document.getElementById(`pf-section-${s.id}`);
      if (!el) continue;
      if (el.getBoundingClientRect().top - top <= 140) current = s.id;
    }
    setActiveSection(current);
  }

  function handlePublishClick() {
    const errs = validateForm(form, variationRows);
    const flat = SECTIONS.filter((s) => errs[s.id].length > 0);
    if (flat.length > 0) {
      const first = flat[0];
      setOpenSections((prev) => ({ ...prev, [first.id]: true }));
      showToast(
        `${flat.reduce((a, s) => a + errs[s.id].length, 0)} issue(s) found — fix highlighted sections to publish.`
      );
      setTimeout(() => {
        document
          .getElementById(`pf-section-${first.id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
      return;
    }
    onPublish();
  }

  const sellingPriceError =
    Number(form.mrp) > 0 && Number(form.price) > Number(form.mrp)
      ? "Selling price cannot be greater than MRP."
      : undefined;
  const nameError =
    errors.basic.length > 0
      ? errors.basic.find((e) => e.includes("name")) ?? undefined
      : undefined;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-stretch justify-center bg-slate-900/60 p-2 backdrop-blur-sm sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.985 }}
        transition={{ type: "spring", damping: 28, stiffness: 320 }}
        className="flex h-full w-full max-w-[1440px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
              <Sparkles className="h-5 w-5" />
              {mode === "add" ? "Add New Product" : "Edit Product"}
            </h2>
            <p className="mt-0.5 truncate text-xs text-white/80 sm:text-sm">
              {mode === "edit" && productName
                ? productName
                : "Fill in the required sections, then publish."}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span
              className={`hidden rounded-full px-3 py-1 text-[11px] font-bold text-white sm:inline-flex ${
                form.status === "published" ? "bg-emerald-500/90" : "bg-amber-500/90"
              }`}
            >
              {form.status === "published" ? "Published" : "Draft"}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-white/80 transition hover:bg-white/20"
              title="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mobile section chips */}
        <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-slate-100 bg-slate-50/70 px-4 py-2 lg:hidden">
          {SECTIONS.map((s) => {
            const n = errors[s.id].length;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => jumpTo(s.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeSection === s.id
                    ? "bg-violet-600 text-white"
                    : "bg-white text-slate-600 ring-1 ring-inset ring-slate-200"
                }`}
              >
                <s.icon className="h-3.5 w-3.5" />
                {s.label}
                {n > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                    {n}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex min-h-0 flex-1">
          {/* Desktop nav */}
          <nav className="hidden w-60 shrink-0 flex-col overflow-y-auto border-r border-slate-100 bg-slate-50/60 p-3 lg:flex">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Form sections
            </p>
            {SECTIONS.map((s) => {
              const n = errors[s.id].length;
              const active = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpTo(s.id)}
                  className={`mb-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/25"
                      : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                  }`}
                >
                  <s.icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{s.label}</span>
                  {n > 0 ? (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {n}
                    </span>
                  ) : (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </button>
              );
            })}
            <div className="mt-auto rounded-xl bg-violet-50/80 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-violet-700">
                <KeyRound className="h-3.5 w-3.5" /> Tip
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                Variant SKUs are generated automatically from the product SKU,
                colour and size.
              </p>
            </div>
          </nav>

          {/* Content */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="admin-page-content min-h-0 flex-1 overflow-y-auto p-4 sm:p-6"
          >
            <div className="mx-auto max-w-3xl space-y-4 pb-10">
              {/* 1. Basic Information */}
              <SectionCard
                id="basic"
                title="Basic Information"
                hint="Name, category, brand & status"
                icon={Info}
                open={openSections.basic}
                onToggle={() => toggleSection("basic")}
                errors={errors.basic}
              >
                <div className="space-y-4">
                  <Field
                    label="Product Name"
                    required
                    error={nameError}
                    hint="Auto-generates the slug & SKU."
                  >
                    <input
                      value={form.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g. Women's Printed Anarkali Kurta"
                      className={`${inputClass} ${
                        nameError ? inputErrorClass : ""
                      }`}
                    />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                    <Field
                      label="Product Slug"
                      required
                      hint="Used in the product URL."
                    >
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Globe className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <input
                            value={form.slug}
                            onChange={(e) => {
                              setSlugTouched(true);
                              patch({ slug: slugify(e.target.value) });
                            }}
                            placeholder="womens-printed-anarkali-kurta"
                            className={`${inputClass} pl-9 font-mono text-xs`}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSlugTouched(false);
                            patch({ slug: slugify(form.name) });
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-violet-50 hover:text-violet-700"
                          title="Regenerate from name"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Regenerate</span>
                        </button>
                      </div>
                    </Field>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Category" required>
                      <select
                        value={form.categoryId}
                        onChange={(e) =>
                          handleCategoryChange(Number(e.target.value))
                        }
                        className={inputClass}
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field
                      label="Brand"
                      hint="Optional — shown on the product page."
                    >
                      <input
                        value={form.brand}
                        onChange={(e) => patch({ brand: e.target.value })}
                        placeholder="e.g. Ma Baba"
                        list="pf-brand-options"
                        className={inputClass}
                      />
                      <datalist id="pf-brand-options">
                        {[
                          "Ma Baba",
                          "Manyavar",
                          "Fabindia",
                          "Biba",
                          "Libas",
                          "Raymond",
                          "Allen Solly",
                          "Peter England",
                          "Levis",
                          "Jockey",
                        ].map((b) => (
                          <option key={b} value={b} />
                        ))}
                      </datalist>
                    </Field>
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Status
                    </span>
                    <StatusSegmented
                      value={form.status}
                      onChange={(status) => patch({ status })}
                    />
                  </div>
                </div>
              </SectionCard>

              {/* 2. Pricing */}
              <SectionCard
                id="pricing"
                title="Pricing"
                hint="MRP, selling price & discount"
                icon={BadgeIndianRupee}
                open={openSections.pricing}
                onToggle={() => toggleSection("pricing")}
                errors={errors.pricing}
              >
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field label="MRP (₹)" hint="Maximum retail price.">
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="number"
                          min={0}
                          value={form.mrp}
                          onChange={(e) => patch({ mrp: e.target.value })}
                          placeholder="1999"
                          className={`${inputClass} pl-9`}
                        />
                      </div>
                    </Field>
                    <Field
                      label="Selling Price (₹)"
                      required={!form.isVariableProduct}
                      error={sellingPriceError}
                    >
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="number"
                          min={0}
                          value={form.price}
                          onChange={(e) => patch({ price: e.target.value })}
                          placeholder="1299"
                          className={`${inputClass} pl-9 ${
                            sellingPriceError ? inputErrorClass : ""
                          }`}
                        />
                      </div>
                    </Field>
                    <Field
                      label="Cost Price (₹)"
                      hint="Admin only — never shown on storefront."
                    >
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="number"
                          min={0}
                          value={form.costPrice}
                          onChange={(e) => patch({ costPrice: e.target.value })}
                          placeholder="899"
                          className={`${inputClass} pl-9`}
                        />
                      </div>
                    </Field>
                  </div>

                  <div
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                      discount > 0
                        ? "border-emerald-200 bg-emerald-50/70"
                        : "border-slate-200 bg-slate-50/70"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Discount
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Auto-calculated from MRP vs selling price
                      </p>
                    </div>
                    {discount > 0 ? (
                      <span className="rounded-full bg-emerald-500 px-3 py-1 text-sm font-black text-white shadow-sm">
                        {discount}% OFF
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-500">
                        —%
                      </span>
                    )}
                  </div>

                  {Number(form.mrp) > 0 && Number(form.price) > 0 && (
                    <p className="text-xs text-slate-400">
                      Margin:{" "}
                      <span className="font-bold text-slate-600">
                        ₹
                        {Math.max(
                          0,
                          (Number(form.price) - (Number(form.costPrice) || 0))
                        ).toLocaleString("en-IN")}
                      </span>{" "}
                      per unit
                      {form.costPrice
                        ? ` (${Math.round(
                            (1 -
                              (Number(form.costPrice) || 0) /
                                (Number(form.price) || 1)) *
                              100
                          )}% margin)`
                        : ""}
                    </p>
                  )}
                </div>
              </SectionCard>

              {/* 3. Inventory */}
              <SectionCard
                id="inventory"
                title="Inventory"
                hint="SKU, stock quantity & alerts"
                icon={Boxes}
                open={openSections.inventory}
                onToggle={() => toggleSection("inventory")}
                errors={errors.inventory}
              >
                <div className="space-y-4">
                  <Field
                    label="Product SKU"
                    hint="Auto-generated — you can edit it."
                  >
                    <div className="flex items-center gap-2">
                      <input
                        value={form.sku}
                        onChange={(e) => {
                          setSkuTouched(true);
                          patch({ sku: e.target.value });
                        }}
                        placeholder={effectiveSku}
                        className={`${inputClass} font-mono text-xs uppercase`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setSkuTouched(false);
                          patch({
                            sku: generateProductSku(form.name, form.categoryId),
                          });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-violet-50 hover:text-violet-700"
                        title="Regenerate SKU"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Stock Quantity"
                      required={!form.isVariableProduct}
                      error={
                        errors.inventory.length
                          ? errors.inventory[0]
                          : undefined
                      }
                    >
                      <input
                        type="number"
                        min={0}
                        value={form.stock}
                        onChange={(e) => patch({ stock: e.target.value })}
                        placeholder="50"
                        className={`${inputClass} ${
                          errors.inventory.length ? inputErrorClass : ""
                        }`}
                      />
                    </Field>
                    <Field
                      label="Low Stock Alert"
                      hint="Notify when stock drops to this level."
                    >
                      <input
                        type="number"
                        min={0}
                        value={form.lowStockAlert}
                        onChange={(e) =>
                          patch({ lowStockAlert: e.target.value })
                        }
                        placeholder="10"
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <Field label="Stock Status">
                    <StockStatusSelect
                      value={form.stockStatus}
                      onChange={(stockStatus) => patch({ stockStatus })}
                    />
                  </Field>
                </div>
              </SectionCard>

              {/* 4. Product Variants */}
              <SectionCard
                id="variants"
                title="Product Variants"
                hint="Colours, sizes & variant images"
                icon={Palette}
                open={openSections.variants}
                onToggle={() => toggleSection("variants")}
                errors={errors.variants}
                badge={
                  form.isVariableProduct ? (
                    <span className="inline-flex items-center rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700 ring-1 ring-inset ring-violet-200">
                      {variationRows.length} colour
                      {variationRows.length !== 1 ? "s" : ""}
                    </span>
                  ) : undefined
                }
              >
                <div className="space-y-4">
                  {mode === "add" ? (
                    <div>
                      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Product type
                      </span>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => {
                            patch({ isVariableProduct: false });
                            onVariationRowsChange([]);
                          }}
                          className={`rounded-xl border px-4 py-3 text-left transition ${
                            !form.isVariableProduct
                              ? "border-violet-500 bg-violet-50 ring-2 ring-violet-500/20"
                              : "border-slate-200 bg-white hover:border-violet-300"
                          }`}
                        >
                          <p className="text-sm font-bold text-slate-800">
                            Simple Product
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            One price & stock. Use the Pricing & Inventory
                            sections.
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => patch({ isVariableProduct: true })}
                          className={`rounded-xl border px-4 py-3 text-left transition ${
                            form.isVariableProduct
                              ? "border-violet-500 bg-violet-50 ring-2 ring-violet-500/20"
                              : "border-slate-200 bg-white hover:border-violet-300"
                          }`}
                        >
                          <p className="text-sm font-bold text-slate-800">
                            Variable Product
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Multiple colours & sizes with per-variant images.
                          </p>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                      <p className="text-sm font-semibold text-slate-700">
                        {form.isVariableProduct
                          ? "Variable product — colours & sizes"
                          : "Simple product"}
                      </p>
                      {form.isVariableProduct && (
                        <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-bold text-violet-700">
                          {variationRows.length} colour
                          {variationRows.length !== 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  )}

                  {form.isVariableProduct && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-4">
                      {variablesLoading ? (
                        <p className="flex items-center gap-2 text-sm text-slate-500">
                          <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
                          Variables load ho rahe hain…
                        </p>
                      ) : (
                        <>
                          <div className="mb-3 flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-700">
                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                            Add Colour, Size & Stock only — variant SKUs are
                            auto-generated from{" "}
                            <span className="font-mono font-bold">
                              {effectiveSku || "your product SKU"}
                            </span>
                            .
                          </div>
                          <VariationTable
                            catalog={catalogVariables}
                            rows={variationRows}
                            onRowsChange={onVariationRowsChange}
                            defaultPrice={form.price}
                            showToast={showToast}
                            baseSku={effectiveSku}
                          />
                        </>
                      )}
                    </div>
                  )}
                </div>
              </SectionCard>

              {/* 5. Description */}
              <SectionCard
                id="description"
                title="Description"
                hint="Highlights, rich text & specs"
                icon={FileText}
                open={openSections.description}
                onToggle={() => toggleSection("description")}
                errors={errors.description}
              >
                <div className="space-y-5">
                  <Field
                    label="Short Description"
                    hint="One or two lines shown under the product title."
                  >
                    <textarea
                      value={form.shortDescription}
                      onChange={(e) =>
                        patch({ shortDescription: e.target.value })
                      }
                      rows={2}
                      placeholder="A breezy anarkali in soft georgette with delicate floral embroidery…"
                      className={`${inputClass} resize-none`}
                    />
                  </Field>

                  <div>
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Highlights
                    </span>
                    <ListEditor
                      items={form.highlights}
                      onChange={(highlights) =>
                        setStringList("highlights", highlights)
                      }
                      placeholder="e.g. 100% breathable cotton"
                      addLabel="Add highlight"
                    />
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Full Description
                    </span>
                    <RichTextEditor
                      value={form.fullDescription}
                      onChange={(fullDescription) =>
                        patch({ fullDescription })
                      }
                    />
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Specifications
                    </span>
                    <KeyValueEditor
                      pairs={form.specifications}
                      onChange={(specifications) => patch({ specifications })}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Wash Care
                      </span>
                      <ListEditor
                        items={form.washCare}
                        onChange={(washCare) => setStringList("washCare", washCare)}
                        placeholder="e.g. Gentle machine wash cold"
                        addLabel="Add care instruction"
                      />
                    </div>
                    <div>
                      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                        Package Contents
                      </span>
                      <ListEditor
                        items={form.packageContents}
                        onChange={(packageContents) =>
                          setStringList("packageContents", packageContents)
                        }
                        placeholder="e.g. 1 Kurta, 1 Dupatta"
                        addLabel="Add item"
                      />
                    </div>
                  </div>
                </div>
              </SectionCard>

              {/* 6. Shipping */}
              <SectionCard
                id="shipping"
                title="Shipping"
                hint="Weight, dimensions & class"
                icon={Truck}
                open={openSections.shipping}
                onToggle={() => toggleSection("shipping")}
                errors={errors.shipping}
              >
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Weight (kg)">
                      <div className="relative">
                        <Ruler className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={form.weight}
                          onChange={(e) => patch({ weight: e.target.value })}
                          placeholder="0.35"
                          className={`${inputClass} pl-9`}
                        />
                      </div>
                    </Field>
                    <Field label="Shipping Class">
                      <select
                        value={form.shippingClass}
                        onChange={(e) =>
                          patch({ shippingClass: e.target.value })
                        }
                        className={inputClass}
                      >
                        <option value="">— Select —</option>
                        {[
                          "Standard",
                          "Express",
                          "Free Shipping",
                          "Heavy Item",
                          "Local Pickup",
                        ].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="Length (cm)">
                      <input
                        type="number"
                        min={0}
                        value={form.length}
                        onChange={(e) => patch({ length: e.target.value })}
                        placeholder="30"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Width (cm)">
                      <input
                        type="number"
                        min={0}
                        value={form.width}
                        onChange={(e) => patch({ width: e.target.value })}
                        placeholder="22"
                        className={inputClass}
                      />
                    </Field>
                    <Field label="Height (cm)">
                      <input
                        type="number"
                        min={0}
                        value={form.height}
                        onChange={(e) => patch({ height: e.target.value })}
                        placeholder="4"
                        className={inputClass}
                      />
                    </Field>
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Info className="h-3.5 w-3.5" />
                    Used to calculate courier rates at checkout.
                  </p>
                </div>
              </SectionCard>

              {/* 7. SEO */}
              <SectionCard
                id="seo"
                title="SEO"
                hint="Meta title, description & keywords"
                icon={Search}
                open={openSections.seo}
                onToggle={() => toggleSection("seo")}
                errors={errors.seo}
              >
                <div className="space-y-4">
                  <Field
                    label="Meta Title"
                    hint={`${form.metaTitle.length}/60 characters recommended`}
                  >
                    <input
                      value={form.metaTitle}
                      onChange={(e) => patch({ metaTitle: e.target.value })}
                      placeholder="Buy Printed Anarkali Kurta Online | Ma Baba"
                      maxLength={70}
                      className={inputClass}
                    />
                  </Field>
                  <Field
                    label="Meta Description"
                    hint={`${form.metaDescription.length}/160 characters recommended`}
                  >
                    <textarea
                      value={form.metaDescription}
                      onChange={(e) =>
                        patch({ metaDescription: e.target.value })
                      }
                      rows={3}
                      placeholder="Shop the latest collection of ethnic wear for women. Free shipping & easy returns."
                      maxLength={180}
                      className={`${inputClass} resize-none`}
                    />
                  </Field>
                  <Field label="Canonical URL">
                    <input
                      value={form.canonicalUrl}
                      onChange={(e) => patch({ canonicalUrl: e.target.value })}
                      placeholder="https://mababaclothstore.in/products/…"
                      className={`${inputClass} font-mono text-xs`}
                    />
                  </Field>
                  <Field
                    label="Search Keywords"
                    hint="Press Enter or comma to add."
                  >
                    <TagInput
                      tags={form.keywords}
                      onChange={(keywords) => setStringList("keywords", keywords)}
                      placeholder="e.g. anarkali, ethnic wear"
                    />
                  </Field>
                </div>
              </SectionCard>

              {/* 8. Tags & Filters */}
              <SectionCard
                id="filters"
                title="Tags & Filters"
                hint="Tags, fabric & other attributes"
                icon={Tags}
                open={openSections.filters}
                onToggle={() => toggleSection("filters")}
                errors={errors.filters}
              >
                <div className="space-y-4">
                  <Field label="Tags" hint="Press Enter or comma to add.">
                    <TagInput
                      tags={form.tags}
                      onChange={(tags) => setStringList("tags", tags)}
                      placeholder="e.g. new-arrival, bestseller"
                    />
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FilterField
                      label="Fabric"
                      value={form.fabric}
                      onChange={(fabric) => patch({ fabric })}
                      listId="pf-fabric"
                      options={[
                        "Cotton",
                        "Pure Cotton",
                        "Silk",
                        "Georgette",
                        "Chiffon",
                        "Linen",
                        "Polyester",
                        "Rayon",
                        "Velvet",
                        "Denim",
                        "Wool",
                        "Khadi",
                      ]}
                    />
                    <FilterField
                      label="Pattern"
                      value={form.pattern}
                      onChange={(pattern) => patch({ pattern })}
                      listId="pf-pattern"
                      options={[
                        "Solid",
                        "Printed",
                        "Floral",
                        "Striped",
                        "Checked",
                        "Polka Dot",
                        "Embroidered",
                        "Woven",
                        "Tie-Dye",
                        "Ombre",
                      ]}
                    />
                    <FilterField
                      label="Sleeve"
                      value={form.sleeve}
                      onChange={(sleeve) => patch({ sleeve })}
                      listId="pf-sleeve"
                      options={[
                        "Sleeveless",
                        "Cap Sleeve",
                        "Short Sleeve",
                        "Half Sleeve",
                        "Three-Quarter",
                        "Full Sleeve",
                      ]}
                    />
                    <FilterField
                      label="Neck"
                      value={form.neck}
                      onChange={(neck) => patch({ neck })}
                      listId="pf-neck"
                      options={[
                        "Round Neck",
                        "V-Neck",
                        "Collar",
                        "Mandarin Collar",
                        "Boat Neck",
                        "Sweetheart",
                        "High Neck",
                        "Square Neck",
                      ]}
                    />
                    <FilterField
                      label="Fit"
                      value={form.fit}
                      onChange={(fit) => patch({ fit })}
                      listId="pf-fit"
                      options={[
                        "Slim Fit",
                        "Regular Fit",
                        "Relaxed Fit",
                        "Oversized",
                        "Tailored",
                        "A-Line",
                        "Straight",
                      ]}
                    />
                    <FilterField
                      label="Occasion"
                      value={form.occasion}
                      onChange={(occasion) => patch({ occasion })}
                      listId="pf-occasion"
                      options={[
                        "Casual",
                        "Formal",
                        "Party",
                        "Wedding",
                        "Festive",
                        "Office",
                        "Ethnic",
                        "Sports",
                      ]}
                    />
                    <FilterField
                      label="Season"
                      value={form.season}
                      onChange={(season) => patch({ season })}
                      listId="pf-season"
                      options={[
                        "Summer",
                        "Winter",
                        "Spring",
                        "Autumn",
                        "All Season",
                      ]}
                    />
                    <FilterField
                      label="Color Family"
                      value={form.colorFamily}
                      onChange={(colorFamily) => patch({ colorFamily })}
                      listId="pf-color"
                      options={[
                        "Red",
                        "Blue",
                        "Green",
                        "Yellow",
                        "Black",
                        "White",
                        "Pink",
                        "Purple",
                        "Orange",
                        "Brown",
                        "Grey",
                        "Multi",
                      ]}
                    />
                  </div>
                </div>
              </SectionCard>
            </div>
          </div>
        </div>

        {/* Sticky action bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2 text-xs">
            {errorCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 font-bold text-rose-600 ring-1 ring-inset ring-rose-200">
                <AlertTriangle className="h-3.5 w-3.5" />
                {errorCount} issue{errorCount !== 1 ? "s" : ""} to fix
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 font-bold text-emerald-600 ring-1 ring-inset ring-emerald-200">
                <Check className="h-3.5 w-3.5" />
                Looks good
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onSaveDraft}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-violet-50 hover:text-violet-700 disabled:opacity-60"
            >
              <Eye className="h-4 w-4" />
              Preview
            </button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handlePublishClick}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/30 transition hover:brightness-110 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  {mode === "edit" ? "Save Changes" : "Publish"}
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {previewOpen && (
          <PreviewModal
            form={form}
            variationRows={variationRows}
            onClose={() => setPreviewOpen(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FilterField({
  label,
  value,
  onChange,
  listId,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  listId: string;
  options: string[];
}) {
  return (
    <Field label={label}>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="—"
        list={listId}
        className={inputClass}
      />
      <datalist id={listId}>
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
    </Field>
  );
}
