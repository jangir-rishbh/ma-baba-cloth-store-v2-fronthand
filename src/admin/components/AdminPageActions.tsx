"use client";

import { Plus } from "lucide-react";

type AdminPageActionsProps = {
  label?: string;
};

export default function AdminPageActions({ label = "Add New" }: AdminPageActionsProps) {
  return (
    <button
      type="button"
      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition hover:shadow-violet-500/40 hover:brightness-110"
    >
      <Plus className="h-4 w-4" />
      {label}
    </button>
  );
}
