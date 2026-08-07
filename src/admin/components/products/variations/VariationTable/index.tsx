"use client";

import { Layers, Plus } from "lucide-react";
import type { ProductVariable } from "@/lib/variables";
import type { VariationFormRow } from "@/types/productVariant";
import {
  createEmptyVariationRow,
  getNonSizeVariables,
  getSizeVariable,
  sortAttributeNames,
} from "@/admin/utils/variationCombinations";
import VariationRow from "../VariationRow";

type VariationTableProps = {
  catalog: ProductVariable[];
  rows: VariationFormRow[];
  onRowsChange: (rows: VariationFormRow[]) => void;
  defaultPrice?: string;
  showToast?: (msg: string) => void;
  /** Optional base SKU used to display auto-generated variant SKUs. */
  baseSku?: string;
};

export default function VariationTable({
  catalog,
  rows,
  onRowsChange,
  defaultPrice = "",
  showToast,
  baseSku = "",
}: VariationTableProps) {
  const nonSizeVars = getNonSizeVariables(catalog);
  const sizeVar = getSizeVariable(catalog);
  const attrNames = sortAttributeNames(nonSizeVars.map((v) => v.name));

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

  const addLabel = attrNames.length > 0 ? `Add ${attrNames[0]}` : "Add variation";

  return (
    <div className="space-y-4">
      {rows.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/90">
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
                  allRows={rows}
                  catalog={catalog}
                  onChange={(next) => updateRow(row.id, next)}
                  onDelete={() => deleteRow(row.id)}
                  canDelete={rows.length > 1}
                  showToast={showToast}
                  baseSku={baseSku}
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
          No variations yet.
        </p>
      )}

      <button
        type="button"
        onClick={handleAddRow}
        className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-violet-300 bg-violet-50/60 px-5 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-100 hover:border-violet-400 w-full justify-center transition"
      >
        <Plus className="h-5 w-5" />
        {addLabel}
      </button>
    </div>
  );
}
