function normalizeKey(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

const styles: Record<string, string> = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Live: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  VIP: "bg-violet-50 text-violet-700 ring-violet-600/20",
  Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Shipped: "bg-blue-50 text-blue-700 ring-blue-600/20",
  Pending: "bg-slate-100 text-slate-600 ring-slate-500/20",
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Failed: "bg-red-50 text-red-700 ring-red-600/20",
  Cancelled: "bg-rose-50 text-rose-700 ring-rose-600/20",
  Refunded: "bg-violet-50 text-violet-700 ring-violet-600/20",
  Placed: "bg-slate-100 text-slate-600 ring-slate-500/20",
  Verified: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Unverified: "bg-amber-50 text-amber-700 ring-amber-600/20",
  "Low Stock": "bg-amber-50 text-amber-700 ring-amber-600/20",
  "Out of Stock": "bg-red-50 text-red-700 ring-red-600/20",
  Expired: "bg-slate-100 text-slate-500 ring-slate-500/20",
  Scheduled: "bg-violet-50 text-violet-700 ring-violet-600/20",
};

export default function StatusBadge({ status }: { status: string }) {
  const key = normalizeKey(status);
  const style = styles[key] ?? styles[status] ?? "bg-slate-100 text-slate-600 ring-slate-500/20";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${style}`}
    >
      {key}
    </span>
  );
}
