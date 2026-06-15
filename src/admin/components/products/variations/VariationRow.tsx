"use client";

import { Trash2, Upload } from "lucide-react";
import type { ProductVariable } from "@/lib/variables";
import type { VariationFormRow } from "@/types/productVariant";
import { sortAttributeNames } from "@/admin/utils/variationCombinations";

const inputClass =
  "w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20";

type VariationRowProps = {
  row: VariationFormRow;
  catalog: ProductVariable[];
  onChange: (row: VariationFormRow) => void;
  onDelete: () => void;
  canDelete: boolean;
  showToast?: (msg: string) => void;
};

export default function VariationRow({
  row,
  catalog,
  onChange,
  onDelete,
  canDelete,
  showToast,
}: VariationRowProps) {
  const attrNames = sortAttributeNames(catalog.map((v) => v.name));

  function setAttribute(name: string, value: string) {
    onChange({
      ...row,
      attributes: { ...row.attributes, [name]: value },
    });
  }

  const label = attrNames.map((n) => row.attributes[n]).filter(Boolean).join(" / ");

  return (
    <tr className="border-b border-slate-100 last:border-0 hover:bg-violet-50/30">
      <td className="px-3 py-3 align-top">
        <span className="text-xs font-medium text-slate-500">{label || "—"}</span>
      </td>
      {attrNames.map((attrName) => {
        const variable = catalog.find((v) => v.name === attrName);
        return (
          <td key={attrName} className="px-2 py-3 align-top">
            <select
              value={row.attributes[attrName] ?? ""}
              onChange={(e) => setAttribute(attrName, e.target.value)}
              className={inputClass}
            >
              <option value="">—</option>
              {variable?.values.map((val) => (
                <option key={val.id} value={val.label}>
                  {val.label}
                </option>
              ))}
            </select>
          </td>
        );
      })}
      <td className="px-2 py-3 align-top">
        <input
          type="number"
          min={0}
          value={row.price}
          onChange={(e) => onChange({ ...row, price: e.target.value })}
          placeholder="₹"
          className={inputClass}
        />
      </td>
      <td className="px-2 py-3 align-top">
        <input
          type="number"
          min={0}
          value={row.stock}
          onChange={(e) => onChange({ ...row, stock: e.target.value })}
          className={inputClass}
        />
      </td>
      <td className="px-2 py-3 align-top">
        <label className="block cursor-pointer">
          <div className="flex items-center gap-2">
            {(row.imageFile || row.image) ? (
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={row.imageFile ? URL.createObjectURL(row.imageFile) : row.image}
                  alt="Variant"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
            <span className={`inline-flex items-center gap-1.5 rounded-lg border border-dashed px-3 py-2 text-xs font-medium transition min-w-[120px] ${
              row.imageFile ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-violet-200 bg-violet-50/50 text-violet-600 hover:bg-violet-100/50"
            }`}>
              <Upload className="h-3.5 w-3.5" />
              {row.imageFile ? row.imageFile.name.slice(0, 12) + (row.imageFile.name.length > 12 ? "…" : "") : "Choose"}
            </span>
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                const file = e.target.files[0];
                const MIN_SIZE = 2 * 1024 * 1024;
                const MAX_SIZE = 5 * 1024 * 1024;

                if (file.size < MIN_SIZE) {
                  const msg = "Warning: Photo size minimum 2MB honi chahiye. Dusri upload karein.";
                  if (showToast) showToast(msg); else alert(msg);
                  e.target.value = "";
                  return;
                }
                if (file.size > MAX_SIZE) {
                  const msg = "Warning: Photo size maximum 5MB honi chahiye. Dusri upload karein.";
                  if (showToast) showToast(msg); else alert(msg);
                  e.target.value = "";
                  return;
                }
                onChange({ ...row, imageFile: file });
              }
            }}
          />
        </label>
      </td>
      <td className="px-2 py-3 align-top text-center">
        <button
          type="button"
          onClick={onDelete}
          disabled={!canDelete}
          className="inline-flex rounded-lg p-2 text-rose-500 transition hover:bg-rose-50 disabled:opacity-30"
          aria-label="Delete variation"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </td>
    </tr>
  );
}
