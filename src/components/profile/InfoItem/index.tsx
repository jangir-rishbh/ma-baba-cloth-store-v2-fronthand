export default function InfoItem({ label, value, icon }: { label: string; value?: string | null; icon: React.ReactNode }) {
  return (
    <div className="group flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/60 p-4 transition-all duration-200 hover:border-orange-200 hover:bg-orange-50/40 hover:shadow-sm">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-white text-orange-600 shadow-sm ring-1 ring-gray-100 transition-colors group-hover:bg-orange-600 group-hover:text-white">
        {icon}
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{label}</dt>
        <dd className="mt-0.5 truncate text-sm font-semibold text-gray-900">{value || "—"}</dd>
      </div>
    </div>
  );
}
