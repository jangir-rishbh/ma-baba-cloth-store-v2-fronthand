import { Trash2, Upload, Plus, X, Pencil } from "lucide-react";
import { useState } from "react";
import type { ProductVariable } from "@/lib/variables";
import type { VariationFormRow, VariantSizeForm } from "@/types/productVariant";
import { sortAttributeNames, isSizeVariable, getSizeVariable, createEmptySizeRow } from "@/admin/utils/variationCombinations";
import { variantSku } from "@/admin/types/productForm";

const inputClass =
  "w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20";

type VariationRowProps = {
  row: VariationFormRow;
  allRows: VariationFormRow[];
  catalog: ProductVariable[];
  onChange: (row: VariationFormRow) => void;
  onDelete: () => void;
  canDelete: boolean;
  showToast?: (msg: string) => void;
  /** Optional base SKU used to display auto-generated variant SKUs. */
  baseSku?: string;
};

export default function VariationRow({
  row,
  allRows,
  catalog,
  onChange,
  onDelete,
  canDelete,
  showToast,
  baseSku = "",
}: VariationRowProps) {
  const sizeVar = getSizeVariable(catalog);
  const nonSizeAttrNames = sortAttributeNames(
    catalog.filter((v) => !isSizeVariable(v.name)).map((v) => v.name)
  );
  const slots = row.imageSlots || [];
  const sizes = row.sizes || [];

  const usedAttributeValues = new Map<string, Set<string>>();
  for (const attrName of nonSizeAttrNames) {
    const taken = new Set<string>();
    for (const r of allRows) {
      if (r.id === row.id) continue;
      const val = r.attributes[attrName];
      if (val) taken.add(val);
    }
    usedAttributeValues.set(attrName, taken);
  }

  function setAttribute(name: string, value: string) {
    onChange({
      ...row,
      attributes: { ...row.attributes, [name]: value },
    });
  }

  function addSize() {
    if (!sizeVar) return;
    onChange({
      ...row,
      sizes: [...sizes, createEmptySizeRow(sizeVar)],
    });
  }

  function updateSize(id: string, next: VariantSizeForm) {
    onChange({
      ...row,
      sizes: sizes.map((s) => (s.id === id ? next : s)),
    });
  }

  function removeSize(id: string) {
    onChange({
      ...row,
      sizes: sizes.filter((s) => s.id !== id),
    });
  }

  const totalStock = sizes.length > 0
    ? sizes.reduce((sum, s) => sum + (Number(s.stock) || 0), 0)
    : Number(row.stock) || 0;

  return (
    <tr className="relative border-b border-slate-100 last:border-0 hover:bg-violet-50/30">
      {nonSizeAttrNames.map((attrName) => {
        const variable = catalog.find((v) => v.name === attrName);
        return (
          <td key={attrName} className="px-2 py-3 align-top">
            <select
              value={row.attributes[attrName] ?? ""}
              onChange={(e) => setAttribute(attrName, e.target.value)}
              className={inputClass}
            >
              <option value="">—</option>
              {variable?.values
                .filter((val) => {
                  const taken = usedAttributeValues.get(attrName);
                  return !taken?.has(val.label);
                })
                .map((val) => (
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
        {baseSku && (
          <span
            className="mt-1 block max-w-[150px] truncate font-mono text-[10px] text-slate-400"
            title={variantSku(baseSku, row.attributes)}
          >
            SKU: {variantSku(baseSku, row.attributes) || "—"}
          </span>
        )}
      </td>
      <td className="px-2 py-3 align-top">
        <div className="flex flex-wrap items-center gap-2 max-w-[200px]">
          {slots.map((slot, index) => {
            const hasImage = !!(slot.file || slot.url);
            return (
              <div key={slot.id} className="relative group/slot h-10 w-10 shrink-0">
                {hasImage ? (
                  <div className="h-full w-full rounded-lg border border-slate-200 bg-slate-50 overflow-hidden shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slot.file ? URL.createObjectURL(slot.file) : slot.url}
                      alt={`Val-${index}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const nextSlots = slots.filter((s) => s.id !== slot.id);
                        onChange({ ...row, imageSlots: nextSlots });
                      }}
                      className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover/slot:opacity-100 transition-opacity duration-200 text-white rounded-lg"
                      title="Remove image"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="block cursor-pointer h-full w-full">
                    <span className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed border-violet-300 bg-violet-50 text-violet-600 hover:bg-violet-100 hover:border-violet-400 transition" title="Choose image">
                      <Upload className="h-4 w-4" />
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          const file = e.target.files[0];
                          const MAX_SIZE = 2 * 1024 * 1024;

                          if (file.size > MAX_SIZE) {
                            const msg = "Warning: Photo size maximum 2MB honi chahiye. Dusri upload karein.";
                            if (showToast) showToast(msg); else alert(msg);
                            e.target.value = "";
                            return;
                          }
                          const nextSlots = slots.map((s) =>
                            s.id === slot.id ? { ...s, file } : s
                          );
                          onChange({ ...row, imageSlots: nextSlots });
                        }
                      }}
                    />
                  </label>
                )}
                {!hasImage && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const nextSlots = slots.filter((s) => s.id !== slot.id);
                      onChange({ ...row, imageSlots: nextSlots });
                    }}
                    className="absolute -right-1 -top-1 hidden group-hover/slot:flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-white shadow hover:bg-rose-600 transition"
                    title="Remove field"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
            );
          })}

          {slots.length < 10 && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const newSlot = {
                  id: `slot-${row.id}-${Date.now()}-${Math.random()}`,
                  url: "",
                  file: null,
                };
                onChange({
                  ...row,
                  imageSlots: [...slots, newSlot],
                });
              }}
              className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:border-violet-300 hover:text-violet-600 transition"
              title="Add image field"
            >
              <Plus className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Sizes section */}
        {sizeVar && (
          <div className="mt-3 border-t border-dashed border-slate-200 pt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {sizeVar.name} (Stock)
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addSize();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm shadow-violet-500/25 hover:bg-violet-700 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                Add {sizeVar.name}
              </button>
            </div>
            {sizes.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic">
                No sizes added yet. Click the “+ Add {sizeVar.name}” button to add.
              </p>
            ) : (
              <div className="space-y-1.5">
                {sizes.map((sz) => (
                  <div key={sz.id} className="flex items-center gap-1.5">
                    <SizeInput
                      value={sz.size}
                      sizeVar={sizeVar}
                      onChange={(value) => updateSize(sz.id, { ...sz, size: value })}
                    />
                    <input
                      type="number"
                      min={0}
                      value={sz.stock}
                      onChange={(e) => updateSize(sz.id, { ...sz, stock: e.target.value })}
                      placeholder="Stock"
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
                    />
                    {baseSku && (
                      <span
                        className="hidden max-w-[140px] truncate font-mono text-[10px] text-slate-400 min-[1200px]:inline-block"
                        title={variantSku(baseSku, row.attributes, sz.size)}
                      >
                        {variantSku(baseSku, row.attributes, sz.size) || "—"}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeSize(sz.id);
                      }}
                      className="rounded p-1 text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition"
                      title="Remove size"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {sizes.length > 0 && (
              <p className="mt-1.5 text-[10px] font-medium text-slate-400">
                Total stock: <span className="text-slate-600">{totalStock}</span>
              </p>
            )}
          </div>
        )}
      </td>
      <td className="px-2 py-3 align-top text-center">
      </td>
      <td className="absolute right-1 top-1">
        <button
          type="button"
          onClick={onDelete}
          disabled={!canDelete}
          className="inline-flex rounded-lg p-2 text-rose-500 transition hover:bg-rose-100 disabled:opacity-30"
          aria-label="Delete variation"
        >
          <Trash2 className="h-5 w-5" />
        </button>
      </td>
    </tr>
  );
}

function SizeInput({
  value,
  sizeVar,
  onChange,
}: {
  value: string;
  sizeVar: ProductVariable;
  onChange: (value: string) => void;
}) {
  const [isCustom, setIsCustom] = useState(() => {
    if (!value) return false;
    return !sizeVar.values.some((v) => v.label === value);
  });

  if (isCustom) {
    return (
      <div className="flex items-center gap-1">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Custom size"
          className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
        />
        <button
          type="button"
          onClick={() => {
            setIsCustom(false);
            onChange(sizeVar.values[0]?.label || "");
          }}
          className="rounded p-1 text-slate-400 hover:text-slate-600 transition"
          title="Use predefined sizes"
        >
          <Pencil className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <select
      value={value}
      onChange={(e) => {
        if (e.target.value === "__custom__") {
          setIsCustom(true);
          onChange("");
        } else {
          onChange(e.target.value);
        }
      }}
      className="w-20 rounded-lg border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
    >
      <option value="">—</option>
      {sizeVar.values.map((val) => (
        <option key={val.id} value={val.label}>
          {val.label}
        </option>
      ))}
      <option value="__custom__">Custom...</option>
    </select>
  );
}
