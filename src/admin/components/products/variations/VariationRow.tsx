import { Trash2, Upload, Plus, X } from "lucide-react";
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
  const slots = row.imageSlots || [];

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
