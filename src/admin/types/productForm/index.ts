import type { VariationFormRow } from "@/types/productVariant";

export type ProductStatus = "draft" | "published";
export type StockStatus = "in_stock" | "out_of_stock" | "pre_order";

export type SpecPair = {
  key: string;
  value: string;
};

/**
 * Full form state for the Add/Edit Product form.
 *
 * Note: the backend currently persists a subset of these fields
 * (name, categoryId, price, stock, description, isVariableProduct, variants,
 * image). The rest are still sent in the payload so they pass through
 * harmlessly and are ready whenever the backend adds columns for them.
 */
export type ProductFormState = {
  // 1. Basic Information
  name: string;
  slug: string;
  categoryId: number;
  brand: string;
  status: ProductStatus;

  // 2. Pricing
  mrp: string;
  price: string; // selling price
  costPrice: string;

  // 3. Inventory
  sku: string;
  stock: string;
  lowStockAlert: string;
  stockStatus: StockStatus;

  // 4. Variants
  isVariableProduct: boolean;

  // 5. Description
  shortDescription: string;
  highlights: string[];
  fullDescription: string;
  specifications: SpecPair[];
  washCare: string[];
  packageContents: string[];

  // 6. Shipping
  weight: string;
  length: string;
  width: string;
  height: string;
  shippingClass: string;

  // 7. SEO
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  keywords: string[];

  // 8. Tags & Filters
  tags: string[];
  fabric: string;
  pattern: string;
  sleeve: string;
  neck: string;
  fit: string;
  occasion: string;
  season: string;
  colorFamily: string;

  // Existing image behaviour (main image upload modal)
  imageFile: File | null;
};

export const CATEGORIES = [
  { id: 1, name: "Men" },
  { id: 2, name: "Women" },
  { id: 3, name: "Kids" },
  { id: 4, name: "Footwear" },
  { id: 5, name: "Accessories" },
];

export const CATEGORY_MAP: Record<number, string> = {
  1: "Men",
  2: "Women",
  3: "Kids",
  4: "Footwear",
  5: "Accessories",
};

export function slugify(value: string): string {
  // Keep unicode letters (e.g. Devanagari product names) so Hindi names still
  // produce a valid slug; English behaviour is unchanged.
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Auto-generate a product SKU, e.g. MB-WOM-KURT3F9A */
export function generateProductSku(name: string, categoryId: number): string {
  const base =
    slugify(name)
      .replace(/-/g, "")
      .slice(0, 4)
      .toUpperCase() || "PRD";
  const prefix = CATEGORY_MAP[categoryId]?.slice(0, 3).toUpperCase() || "GEN";
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MB-${prefix}-${base}${rand}`;
}

/** Auto-generate a variant SKU from the product SKU + attributes (+ size). */
export function variantSku(
  baseSku: string,
  attributes: Record<string, string>,
  size?: string
): string {
  const colorVal =
    Object.entries(attributes).find(([k]) => /colou?r/i.test(k))?.[1] ??
    Object.values(attributes)[0] ??
    "";
  const parts = [baseSku, colorVal, size]
    .filter((p): p is string => Boolean(p))
    .map((s) => s.toUpperCase().replace(/\s+/g, "-"));
  return parts.join("-");
}

export function emptyProductForm(): ProductFormState {
  return {
    name: "",
    slug: "",
    categoryId: 1,
    brand: "",
    status: "draft",

    mrp: "",
    price: "",
    costPrice: "",

    sku: "",
    stock: "",
    lowStockAlert: "",
    stockStatus: "in_stock",

    isVariableProduct: false,

    shortDescription: "",
    highlights: [],
    fullDescription: "",
    specifications: [{ key: "", value: "" }],
    washCare: [],
    packageContents: [],

    weight: "",
    length: "",
    width: "",
    height: "",
    shippingClass: "",

    metaTitle: "",
    metaDescription: "",
    canonicalUrl: "",
    keywords: [],

    tags: [],
    fabric: "",
    pattern: "",
    sleeve: "",
    neck: "",
    fit: "",
    occasion: "",
    season: "",
    colorFamily: "",

    imageFile: null,
  };
}

/* ------------------------------------------------------------------ */
/* Draft (Save Draft) — stored locally, backend is left untouched      */
/* ------------------------------------------------------------------ */

export const PRODUCT_DRAFT_KEY = "mb-admin-product-draft";

export type ProductDraft = {
  form: ProductFormState;
  variationRows: VariationFormRow[];
  savedAt: string;
};

export function saveProductDraft(
  form: ProductFormState,
  variationRows: VariationFormRow[]
): void {
  const draft: ProductDraft = {
    form,
    variationRows,
    savedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(PRODUCT_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function loadProductDraft(): ProductDraft | null {
  try {
    const raw = localStorage.getItem(PRODUCT_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ProductDraft>;
    if (!parsed || !parsed.form) return null;
    return {
      // Files can't survive JSON round-trips (they become "{}"), so always reset.
      form: { ...emptyProductForm(), ...parsed.form, imageFile: null },
      variationRows: Array.isArray(parsed.variationRows)
        ? parsed.variationRows
        : [],
      savedAt: parsed.savedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function clearProductDraft(): void {
  try {
    localStorage.removeItem(PRODUCT_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/* Payload extras — sent to the API, ignored by the backend for now    */
/* ------------------------------------------------------------------ */

export function formToExtras(form: ProductFormState) {
  return {
    slug: form.slug.trim() || null,
    brand: form.brand.trim() || null,
    status: form.status,

    mrp: form.mrp ? Number(form.mrp) : null,
    costPrice: form.costPrice ? Number(form.costPrice) : null,

    sku: form.sku.trim() || null,
    lowStockAlert: form.lowStockAlert ? Number(form.lowStockAlert) : null,
    stockStatus: form.stockStatus,

    shortDescription: form.shortDescription.trim() || null,
    highlights: form.highlights.map((h) => h.trim()).filter(Boolean),
    specifications: form.specifications
      .map((s) => ({ key: s.key.trim(), value: s.value.trim() }))
      .filter((s) => s.key || s.value),
    washCare: form.washCare.map((w) => w.trim()).filter(Boolean),
    packageContents: form.packageContents.map((p) => p.trim()).filter(Boolean),

    shipping: {
      weight: form.weight ? Number(form.weight) : null,
      length: form.length ? Number(form.length) : null,
      width: form.width ? Number(form.width) : null,
      height: form.height ? Number(form.height) : null,
      shippingClass: form.shippingClass.trim() || null,
    },

    seo: {
      metaTitle: form.metaTitle.trim() || null,
      metaDescription: form.metaDescription.trim() || null,
      canonicalUrl: form.canonicalUrl.trim() || null,
      keywords: form.keywords.map((k) => k.trim()).filter(Boolean),
    },

    tags: form.tags.map((t) => t.trim()).filter(Boolean),
    filters: {
      fabric: form.fabric.trim() || null,
      pattern: form.pattern.trim() || null,
      sleeve: form.sleeve.trim() || null,
      neck: form.neck.trim() || null,
      fit: form.fit.trim() || null,
      occasion: form.occasion.trim() || null,
      season: form.season.trim() || null,
      colorFamily: form.colorFamily.trim() || null,
    },
  };
}

/** Discount % automatically derived from MRP vs selling price. */
export function computeDiscount(mrp: string, price: string): number {
  const m = Number(mrp);
  const p = Number(price);
  if (!(m > 0) || !(p > 0) || p >= m) return 0;
  return Math.min(95, Math.round(((m - p) / m) * 100));
}
