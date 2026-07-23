type Column<T> = {
  key: keyof T | string;
  header: string;
  render?: (row: T, index: number) => React.ReactNode;
};

type AdminDataTableProps<T extends Record<string, unknown>> = {
  columns: Column<T>[];
  data: T[];
  keyField?: keyof T;
};

export default function AdminDataTable<T extends Record<string, unknown>>({
  columns,
  data,
  keyField = "id" as keyof T,
}: AdminDataTableProps<T>) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((row, i) => (
              <tr
                key={String(row[keyField] ?? i)}
                className="transition hover:bg-violet-50/40"
              >
                {columns.map((col) => (
                  <td key={String(col.key)} className="px-5 py-3.5 text-slate-700">
                    {col.render
                      ? col.render(row, i)
                      : String(row[col.key as keyof T] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
