import type { ProductVariable } from "@/lib/variables";
import type { VariationFormRow, VariantSizeForm } from "@/types/productVariant";
import { sortAttributeNames } from "@/lib/variations";

export { sortAttributeNames } from "@/lib/variations";

const SIZE_KEYWORDS = ["size"];

export function isSizeVariable(name: string): boolean {
  return SIZE_KEYWORDS.some((kw) => name.toLowerCase().includes(kw));
}

export function getSizeVariable(catalog: ProductVariable[]): ProductVariable | undefined {
  return catalog.find((v) => isSizeVariable(v.name));
}

export function getNonSizeVariables(catalog: ProductVariable[]): ProductVariable[] {
  return catalog.filter((v) => !isSizeVariable(v.name));
}

export function getDefaultSelectedValues(
  catalog: ProductVariable[]
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  const nonSize = getNonSizeVariables(catalog);
  for (const v of nonSize) {
    out[v.id] = v.values.map((val) => val.label).filter(Boolean);
  }
  return out;
}

function cartesian<T>(arrays: T[][]): T[][] {
  if (arrays.length === 0) return [[]];
  return arrays.reduce<T[][]>(
    (acc, curr) => acc.flatMap((a) => curr.map((c) => [...a, c])),
    [[]]
  );
}

export function generateVariationCombinations(
  catalog: ProductVariable[],
  selectedByVariableId: Record<string, string[]>,
  defaultPrice = "",
  defaultStock = "0"
): VariationFormRow[] {
  // Exclude "Size" from combination generation
  const nonSizeVars = catalog.filter((v) => {
    if (isSizeVariable(v.name)) return false;
    const picked = selectedByVariableId[v.id] || [];
    return picked.length > 0;
  });

  if (nonSizeVars.length === 0) return [];

  const names = sortAttributeNames(nonSizeVars.map((v) => v.name));
  const orderedVars = names
    .map((name) => nonSizeVars.find((v) => v.name === name))
    .filter((v): v is ProductVariable => Boolean(v));

  const valueLists = orderedVars.map((v) =>
    (selectedByVariableId[v.id] || []).map((label) => ({
      name: v.name,
      label,
    }))
  );

  const combos = cartesian(valueLists);

  const sizeVar = getSizeVariable(catalog);
  const defaultSizeValues = sizeVar && sizeVar.values.length > 0
    ? [{
        size: sizeVar.values[0].label,
        stock: defaultStock,
      }]
    : [];

  return combos.map((combo, index) => {
    const attributes: Record<string, string> = {};
    for (const item of combo) {
      attributes[item.name] = item.label;
    }
    const sizes: VariantSizeForm[] = defaultSizeValues.map((sv) => ({
      id: `sz-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
      size: sv.size,
      stock: sv.stock,
    }));
    return {
      id: `var-row-${Date.now()}-${index}`,
      attributes,
      price: defaultPrice,
      stock: defaultStock,
      image: "",
      sizes,
    };
  });
}

export function createEmptyVariationRow(
  catalog: ProductVariable[],
  defaultPrice = "",
  defaultStock = "0"
): VariationFormRow {
  const nonSizeVars = getNonSizeVariables(catalog);
  const attributes: Record<string, string> = {};
  for (const v of nonSizeVars) {
    attributes[v.name] = v.values[0]?.label ?? "";
  }
  return {
    id: `var-row-${Date.now()}`,
    attributes,
    price: defaultPrice,
    stock: defaultStock,
    image: "",
    sizes: [],
  };
}

export function createEmptySizeRow(sizeVar: ProductVariable): VariantSizeForm {
  return {
    id: `sz-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    size: sizeVar.values[0]?.label ?? "",
    stock: "0",
  };
}

export function validateVariationRows(rows: VariationFormRow[]): string | null {
  if (rows.length === 0) return "Add at least one variation.";
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const attrs = Object.values(row.attributes).filter(Boolean);
    if (attrs.length === 0) return `Row ${i + 1}: select all attributes.`;
    if (!row.price.trim() || Number(row.price) <= 0) {
      return `Row ${i + 1}: enter a valid price.`;
    }
  }
  return null;
}

export function variationsToPayload(rows: VariationFormRow[]) {
  return rows.map((row, index) => {
    const sizes = row.sizes && row.sizes.length > 0
      ? row.sizes.map((s) => ({
          size: s.size,
          stock: Number(s.stock) || 0,
        }))
      : undefined;
    return {
      attributes: row.attributes,
      price: Number(row.price) || 0,
      stock: sizes
        ? sizes.reduce((sum, s) => sum + s.stock, 0)
        : (Number(row.stock) || 0),
      sizes,
      image: row.image.trim() || null,
      sortOrder: index,
    };
  });
}

export { findMatchingVariant, getAttributeOptions } from "@/lib/variations";
