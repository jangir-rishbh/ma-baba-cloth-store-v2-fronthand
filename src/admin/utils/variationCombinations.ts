import type { ProductVariable } from "@/lib/variables";
import type { VariationFormRow } from "@/types/productVariant";
import { sortAttributeNames } from "@/lib/variations";

export { sortAttributeNames } from "@/lib/variations";

export function getDefaultSelectedValues(
  catalog: ProductVariable[]
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const v of catalog) {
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
  const activeVars = catalog.filter((v) => {
    const picked = selectedByVariableId[v.id] || [];
    return picked.length > 0;
  });

  if (activeVars.length === 0) return [];

  const names = sortAttributeNames(activeVars.map((v) => v.name));
  const orderedVars = names
    .map((name) => activeVars.find((v) => v.name === name))
    .filter((v): v is ProductVariable => Boolean(v));

  const valueLists = orderedVars.map((v) =>
    (selectedByVariableId[v.id] || []).map((label) => ({
      name: v.name,
      label,
    }))
  );

  const combos = cartesian(valueLists);

  return combos.map((combo, index) => {
    const attributes: Record<string, string> = {};
    for (const item of combo) {
      attributes[item.name] = item.label;
    }
    return {
      id: `var-row-${Date.now()}-${index}`,
      attributes,
      price: defaultPrice,
      stock: defaultStock,
      image: "",
    };
  });
}

export function createEmptyVariationRow(
  catalog: ProductVariable[],
  defaultPrice = "",
  defaultStock = "0"
): VariationFormRow {
  const attributes: Record<string, string> = {};
  for (const v of catalog) {
    attributes[v.name] = v.values[0]?.label ?? "";
  }
  return {
    id: `var-row-${Date.now()}`,
    attributes,
    price: defaultPrice,
    stock: defaultStock,
    image: "",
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
  return rows.map((row, index) => ({
    attributes: row.attributes,
    price: Number(row.price) || 0,
    stock: Number(row.stock) || 0,
    image: row.image.trim() || null,
    sortOrder: index,
  }));
}

export { findMatchingVariant, getAttributeOptions } from "@/lib/variations";
