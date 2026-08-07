"use client";

import type { ProductVariable } from "@/lib/variables";

type VariableSelectorProps = {
  catalog: ProductVariable[];
  selectedByVariableId: Record<string, string[]>;
  onChange: (next: Record<string, string[]>) => void;
};

export default function VariableSelector({
  catalog,
  selectedByVariableId,
  onChange,
}: VariableSelectorProps) {
  function toggleValue(variableId: string, label: string) {
    const current = selectedByVariableId[variableId] || [];
    const next = current.includes(label)
      ? current.filter((l) => l !== label)
      : [...current, label];
    onChange({ ...selectedByVariableId, [variableId]: next });
  }

  function selectAll(variableId: string, labels: string[]) {
    onChange({ ...selectedByVariableId, [variableId]: [...labels] });
  }

  function clearAll(variableId: string) {
    onChange({ ...selectedByVariableId, [variableId]: [] });
  }

  return (
    <div className="space-y-4 rounded-xl border border-violet-200/80 bg-violet-50/40 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-800">Attributes for combinations</p>
        <p className="mt-0.5 text-xs text-slate-500">
          Select which values to include when generating all variations
        </p>
      </div>

      {catalog.map((variable) => {
        const allLabels = variable.values.map((v) => v.label);
        const picked = selectedByVariableId[variable.id] || [];

        return (
          <div key={variable.id}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase text-slate-500">
                {variable.name}
              </span>
              <div className="flex gap-2 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => selectAll(variable.id, allLabels)}
                  className="text-violet-600 hover:underline"
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => clearAll(variable.id)}
                  className="text-slate-500 hover:underline"
                >
                  None
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {variable.values.map((val) => {
                const active = picked.includes(val.label);
                return (
                  <button
                    key={val.id}
                    type="button"
                    onClick={() => toggleValue(variable.id, val.label)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                      active
                        ? "border-violet-500 bg-violet-600 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-violet-300"
                    }`}
                  >
                    {val.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
