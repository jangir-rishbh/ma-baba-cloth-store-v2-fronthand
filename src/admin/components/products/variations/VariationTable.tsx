"use client";

import { Layers, Plus, Sparkles } from "lucide-react";
import type { ProductVariable } from "@/lib/variables";
import type { VariationFormRow } from "@/types/productVariant";
import {
  createEmptyVariationRow,
  generateVariationCombinations,
  getDefaultSelectedValues,
  getNonSizeVariables,
  getSizeVariable,
  isSizeVariable,
  sortAttributeNames,
} from "@/admin/utils/variationCombinations";
import VariableSelector from "./VariableSelector";
import VariationRow from "./VariationRow";

type VariationTableProps = {
  catalog: ProductVariable[];
  rows: VariationFormRow[];
  onRowsChange: (rows: VariationFormRow[]) => void;
  selectedValues: Record<string, string[]>;
  onSelectedValuesChange: (next: Record<string, string[]>) => void;
  defaultPrice?: string;
  showToast?: (msg: string) => void;
};

export default function VariationTable({
  catalog,
  rows,
  onRowsChange,
  selectedValues,
  onSelectedValuesChange,
  defaultPrice = "",
  showToast,
}: VariationTableProps) {
  const nonSizeVars = getNonSizeVariables(catalog);
  const sizeVar = getSizeVariable(catalog);
  const attrNames = sortAttributeNames(nonSizeVars.map((v) => v.name));

  function handleGenerate() {
    const generated = generateVariationCombinations(
      catalog,
      selectedValues,
      defaultPrice,
      "0"
    );
    if (generated.length === 0) return;
    onRowsChange(generated);
  }

  function handleAddRow() {
    onRowsChange([...rows, createEmptyVariationRow(catalog, defaultPrice, "0")]);
  }

  function updateRow(id: string, next: VariationFormRow) {
    onRowsChange(rows.map((r) => (r.id === id ? next : r)));
  }

  function deleteRow(id: string) {
    onRowsChange(rows.filter((r) => r.id !== id));
  }

  if (catalog.length === 0) {
    return (
      <p className="text-sm text-amber-700">
        Koi variable nahi mila. Admin → Variables se pehle Color aur Size add karein.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <VariableSelector
        catalog={catalog.filter((v) => !isSizeVariable(v.name))}
        selectedByVariableId={selectedValues}
        onChange={onSelectedValuesChange}
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-violet-500/25 hover:brightness-110"
        >
          <Sparkles className="h-4 w-4" />
          Generate variations
        </button>
        <button
          type="button"
          onClick={handleAddRow}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-violet-300"
        >
          <Plus className="h-4 w-4" />
          Add variation
        </button>
      </div>

      {rows.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/90">
                <th className="px-3 py-3 text-xs font-semibold uppercase text-slate-500">
                  Variation
                </th>
                {attrNames.map((name) => (
                  <th
                    key={name}
                    className="px-2 py-3 text-xs font-semibold uppercase text-slate-500"
                  >
                    {name}
                  </th>
                ))}
                <th className="px-2 py-3 text-xs font-semibold uppercase text-slate-500">
                  Price (₹)
                </th>
                <th className="px-2 py-3 text-xs font-semibold uppercase text-slate-500">
                  {sizeVar ? `${sizeVar.name} / Stock` : "Stock"}
                </th>
                <th className="px-2 py-3 text-xs font-semibold uppercase text-slate-500">
                  Image & {sizeVar ? sizeVar.name : "Details"}
                </th>
                <th className="px-2 py-3 text-center text-xs font-semibold uppercase text-slate-500">
                  <span className="sr-only">Delete</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <VariationRow
                  key={row.id}
                  row={row}
                  catalog={catalog}
                  onChange={(next) => updateRow(row.id, next)}
                  onDelete={() => deleteRow(row.id)}
                  canDelete={rows.length > 1}
                  showToast={showToast}
                />
              ))}
            </tbody>
          </table>
          <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/50 px-4 py-2 text-xs text-slate-500">
            <Layers className="h-3.5 w-3.5" />
            {rows.length} variation{rows.length !== 1 ? "s" : ""}
          </div>
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
          Select attribute values above, then click Generate variations — or Add variation
          manually.
        </p>
      )}
    </div>
  );
}
