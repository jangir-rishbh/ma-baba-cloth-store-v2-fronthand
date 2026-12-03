import type { ProductVariant } from "@/types/productVariant";

export function sortAttributeNames(names: string[]): string[] {
  const order = ["color", "colour", "size"];
  return [...names].sort((a, b) => {
    const ai = order.findIndex((o) => a.toLowerCase().includes(o));
    const bi = order.findIndex((o) => b.toLowerCase().includes(o));
    const aRank = ai === -1 ? 99 : ai;
    const bRank = bi === -1 ? 99 : bi;
    if (aRank !== bRank) return aRank - bRank;
    return a.localeCompare(b);
  });
}

export function findMatchingVariant(
  variants: ProductVariant[],
  selected: Record<string, string>
) {
  return variants.find((v) =>
    Object.entries(selected).every(([key, value]) => {
      if (!value) return true;
      return String(v.attributes[key] || "").trim().toLowerCase() === value.trim().toLowerCase();
    })
  );
}

export function getAttributeOptions(
  variants: ProductVariant[],
  attributeName: string
): string[] {
  const set = new Set<string>();
  for (const v of variants) {
    const val = v.attributes[attributeName];
    if (val) set.add(val);
  }
  return [...set];
}

function findAttributeKey(variants: ProductVariant[], matcher: (name: string) => boolean): string | null {
  for (const v of variants) {
    for (const key of Object.keys(v.attributes)) {
      if (matcher(key.toLowerCase())) return key;
    }
  }
  return null;
}

/** Attribute key for color (Color, Colour, etc.) */
export function getColorAttributeKey(variants: ProductVariant[]): string | null {
  return findAttributeKey(variants, (n) => n.includes("color") || n.includes("colour"));
}

/** Attribute key for size */
export function getSizeAttributeKey(variants: ProductVariant[]): string | null {
  return findAttributeKey(variants, (n) => n.includes("size"));
}

/**
 * First variant matching a color (any size). Used on product cards when only color is selected.
 */
export function getVariantByColor(
  variants: ProductVariant[],
  color: string,
  colorKey?: string | null
): ProductVariant | null {
  if (!variants.length || !color) return null;
  const key = colorKey ?? getColorAttributeKey(variants);
  if (!key) return variants[0] ?? null;
  const target = color.trim().toLowerCase();
  return variants.find((v) => String(v.attributes[key] || "").trim().toLowerCase() === target) ?? null;
}

/** Default variant for card: first by sort order with image, else first color match */
export function getDefaultCardVariant(
  variants: ProductVariant[],
  colorKey?: string | null
): ProductVariant | null {
  if (!variants.length) return null;
  const key = colorKey ?? getColorAttributeKey(variants);
  const sorted = [...variants].sort((a, b) => a.sortOrder - b.sortOrder);
  const withImage = sorted.find((v) => v.image);
  if (withImage) return withImage;
  if (key) {
    const colors = getAttributeOptions(variants, key);
    if (colors[0]) {
      return getVariantByColor(variants, colors[0], key) ?? sorted[0];
    }
  }
  return sorted[0];
}

export function resolveVariantImage(
  variant: ProductVariant | null | undefined,
  fallback: string | null
): string {
  return getFirstVariantImage(variant, fallback);
}

/** First non-empty image among all size rows for a color */
export function getVariantImageForColor(
  variants: ProductVariant[],
  color: string,
  colorKey?: string | null
): string | null {
  if (!variants.length || !color) return null;
  const key = colorKey ?? getColorAttributeKey(variants);
  const target = color.trim().toLowerCase();
  const pool = key
    ? variants.filter((v) => String(v.attributes[key] || "").trim().toLowerCase() === target)
    : variants;
  const withImage = pool.find((v) => v.images?.[0] || v.image?.trim());
  return getFirstVariantImage(withImage, null) || null;
}

export type VariantThumbnail = {
  url: string;
  variantId: number;
};

/** Get all image URLs for a single variant (variant_images table se, ya legacy comma-separated se) */
export function getVariantGallery(variant: ProductVariant | null | undefined): string[] {
  if (variant?.images?.length) {
    return variant.images.filter((u) => u && !u.includes("example.com") && (u.startsWith("http") || u.startsWith("/")));
  }
  if (variant?.image?.trim()) {
    return variant.image
      .split(",")
      .map((u) => u.trim())
      .filter((u) => u && !u.includes("example.com") && (u.startsWith("http") || u.startsWith("/")));
  }
  return [];
}

/** First image from a variant's gallery, or fallback */
export function getFirstVariantImage(
  variant: ProductVariant | null | undefined,
  fallback: string | null
): string {
  const gallery = getVariantGallery(variant);
  return gallery[0] || fallback?.trim() || "";
}

/** Har variant row ki pehli uploaded image — sirf jo admin ne upload ki ho */
export function getVariantImages(variants: ProductVariant[]): VariantThumbnail[] {
  return variants
    .filter((v) => v.images?.[0] || v.image?.trim())
    .map((v) => ({
      url: (v.images?.[0] || v.image || "").split(",")[0].trim(),
      variantId: v.id,
    }));
}

/** @deprecated use getVariantImages */
export function getUniqueVariantImages(variants: ProductVariant[]): VariantThumbnail[] {
  return getVariantImages(variants);
}

/** Detail page: active variant ki first uploaded image, warna product fallback */
export function resolveDetailPageImage(
  activeVariant: ProductVariant | null | undefined,
  productImage: string | null
): string {
  return getFirstVariantImage(activeVariant, productImage);
}

const NAMED_COLOR_HEX: Record<string, string> = {
  black: "#171717",
  white: "#f5f5f5",
  red: "#dc2626",
  blue: "#2563eb",
  green: "#16a34a",
  yellow: "#eab308",
  orange: "#ea580c",
  pink: "#ec4899",
  purple: "#9333ea",
  brown: "#78350f",
  beige: "#d6d3d1",
  navy: "#1e3a5f",
  grey: "#6b7280",
  gray: "#6b7280",
  gold: "#ca8a04",
  silver: "#9ca3af",
  maroon: "#7f1d1d",
  cream: "#fef3c7",
  olive: "#65a30d",
  teal: "#0d9488",
  coral: "#fb7185",
  burgundy: "#881337",
  khaki: "#a8a29e",
  multicolor: "linear-gradient(135deg,#ef4444,#eab308,#22c55e,#3b82f6)",
};

type SwatchStyle = { backgroundColor?: string; background?: string };

/** Swatch fill for a color label (falls back to neutral if unknown) */
export function colorNameToSwatchStyle(colorName: string): SwatchStyle {
  const normalized = colorName.toLowerCase().trim();
  for (const [name, hex] of Object.entries(NAMED_COLOR_HEX)) {
    if (normalized === name || normalized.includes(name)) {
      if (hex.startsWith("linear")) {
        return { background: hex };
      }
      return { backgroundColor: hex };
    }
  }
  let hash = 0;
  for (let i = 0; i < colorName.length; i++) {
    hash = colorName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return { backgroundColor: `hsl(${hue} 55% 45%)` };
}

/** Unique Color / Size labels from product variants for homepage text */
export function getVariantDisplayLabels(variants: ProductVariant[]): {
  colorKey: string | null;
  sizeKey: string | null;
  colors: string[];
  sizes: string[];
} {
  if (!variants?.length) {
    return { colorKey: null, sizeKey: null, colors: [], sizes: [] };
  }

  const colorKey = findAttributeKey(variants, (n) => n.includes("color") || n.includes("colour"));
  const sizeKey = findAttributeKey(variants, (n) => n.includes("size"));

  const colors = colorKey ? getAttributeOptions(variants, colorKey) : [];
  const sizes = sizeKey ? getAttributeOptions(variants, sizeKey) : [];

  return { colorKey, sizeKey, colors, sizes };
}

/** Get available sizes for a specific variant (color) from embedded sizes */
export function getVariantSizes(variant: ProductVariant | null | undefined): string[] {
  if (!variant?.sizes?.length) return [];
  return variant.sizes
    .filter((s) => s.stock > 0)
    .map((s) => s.size);
}

/** Get all color → sizes mappings for use on home page / product cards */
export function getVariantSizeDisplayMap(
  variants: ProductVariant[],
  colorKey: string | null
): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  if (!variants?.length) return map;

  for (const v of variants) {
    const color = colorKey ? v.attributes[colorKey] : "";
    if (!color) continue;
    const sizes = v.sizes
      ?.filter((s) => s.stock > 0)
      .map((s) => s.size) || [];
    if (sizes.length > 0) {
      if (!map[color]) map[color] = [];
      map[color] = [...new Set([...map[color], ...sizes])];
    }
  }
  return map;
}
