"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Plus, X } from "lucide-react";
import AdminDataTable from "@/admin/components/AdminDataTable";
import {
  createVariable,
  fetchVariables,
  updateVariable,
  type ProductVariable,
  type VariableValue,
} from "@/lib/variables";

export type VariableValueColumn = {
  id: string;
  label: string;
};

function newColumn(label = ""): VariableValueColumn {
  return { id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, label };
}

function valuesToColumns(values: VariableValue[]): VariableValueColumn[] {
  if (values.length === 0) return [newColumn()];
  return values.map((v) => ({ id: v.id, label: v.label }));
}

const inputClass =
  "w-full rounded-lg border border-slate-200 px-2.5 py-2 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20";

export default function AdminVariablesManager() {
  const [variables, setVariables] = useState<ProductVariable[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [columns, setColumns] = useState<VariableValueColumn[]>([newColumn()]);
  const [toast, setToast] = useState<string | null>(null);

  const isEditing = editingId !== null;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }, []);

  const loadVariables = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchVariables();
      if (res.success && res.data) {
        setVariables(res.data);
      } else {
        showToast(res.message || "Variables load nahi ho paye");
      }
    } catch {
      showToast("Server error. Please contact the administrator.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadVariables();
  }, [loadVariables]);

  function resetForm() {
    setName("");
    setColumns([newColumn()]);
    setEditingId(null);
    setShowForm(false);
  }

  function openAddForm() {
    setEditingId(null);
    setName("");
    setColumns([newColumn()]);
    setShowForm(true);
  }

  function openEditForm(variable: ProductVariable) {
    setEditingId(variable.id);
    setName(variable.name);
    setColumns(valuesToColumns(variable.values));
    setShowForm(true);
  }

  function addColumn() {
    setColumns((prev) => [...prev, newColumn()]);
  }

  function removeColumn(id: string) {
    setColumns((prev) => (prev.length <= 1 ? prev : prev.filter((c) => c.id !== id)));
  }

  function updateColumn(id: string, label: string) {
    setColumns((prev) => prev.map((c) => (c.id === id ? { ...c, label } : c)));
  }

  const filledColumns = columns.filter((c) => c.label.trim());

  async function handleSaveVariable() {
    const trimmedName = name.trim();
    if (!trimmedName || filledColumns.length === 0) return;

    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        values: filledColumns.map((c) => ({ label: c.label.trim() })),
      };

      const res = isEditing
        ? await updateVariable(editingId!, payload)
        : await createVariable(payload);

      if (!res.success || !res.data) {
        showToast(res.message || "Save failed");
        return;
      }

      if (isEditing) {
        setVariables((prev) => prev.map((v) => (v.id === editingId ? res.data! : v)));
        showToast("Variable updated");
      } else {
        setVariables((prev) => [...prev, res.data!]);
        showToast("Variable saved");
      }
      resetForm();
    } catch {
      showToast("Server error. Please contact the administrator.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="border-b border-slate-200/80 bg-white/80 px-6 py-4 backdrop-blur-sm">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => (showForm && !isEditing ? resetForm() : openAddForm())}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/30 transition hover:brightness-110"
        >
          <Plus className="h-5 w-5" />
          Add Variable
        </motion.button>
      </div>

      <div className="admin-page-content space-y-5 p-6">
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    {isEditing ? "Edit variable" : "New variable"}
                  </h3>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    aria-label="Close form"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <label className="block">
                    <span className="text-xs font-semibold uppercase text-slate-500">
                      Variable name
                    </span>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Size, Color, Material"
                      className={`${inputClass} mt-1 rounded-xl px-3 py-2.5`}
                    />
                  </label>

                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-500">
                      Variable values
                    </span>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/50 p-2">
                        {columns.map((col) => (
                          <div key={col.id} className="relative w-[100px] shrink-0">
                            {columns.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeColumn(col.id)}
                                className="absolute -right-1.5 -top-1.5 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-slate-200 text-slate-500 hover:bg-rose-100 hover:text-rose-600"
                                aria-label="Remove"
                              >
                                <X className="h-2.5 w-2.5" />
                              </button>
                            )}
                            <input
                              value={col.label}
                              onChange={(e) => updateColumn(col.id, e.target.value)}
                              placeholder="Value"
                              className={inputClass}
                            />
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={addColumn}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-violet-600 transition hover:bg-violet-50"
                        aria-label="Add column"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={resetForm}
                      disabled={saving}
                      className="flex-1 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveVariable}
                      disabled={saving || !name.trim() || filledColumns.length === 0}
                      className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {saving ? "Saving..." : isEditing ? "Update variable" : "Save variable"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-slate-200/80" />
        ) : variables.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
            Koi variable nahi hai. Add Variable se pehla variable save karein.
          </p>
        ) : (
          <AdminDataTable
            data={variables.map((v) => ({
              id: v.id,
              name: v.name,
              values: v.values.map((c: VariableValue) => c.label).join(", "),
              count: String(v.values.length),
              _raw: v,
            }))}
            keyField="id"
            columns={[
              { key: "name", header: "Variable name" },
              { key: "values", header: "Values" },
              { key: "count", header: "Count" },
              {
                key: "actions",
                header: "Actions",
                render: (row) => {
                  const variable = row._raw as ProductVariable;
                  return (
                    <button
                      type="button"
                      onClick={() => openEditForm(variable)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-600 transition hover:border-violet-300 hover:bg-violet-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  );
                },
              },
            ]}
          />
        )}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
