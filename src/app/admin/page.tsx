import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminStatCard from "@/admin/components/AdminStatCard";
import AdminDataTable from "@/admin/components/AdminDataTable";
import StatusBadge from "@/admin/components/StatusBadge";
import type { AdminStatIconName } from "@/admin/components/AdminStatCard";
import { dashboardStats, recentOrders } from "@/admin/data/mock";
import { ArrowUpRight } from "lucide-react";

const statIconNames: AdminStatIconName[] = ["revenue", "orders", "products", "users"];

export default function AdminDashboardPage() {
  return (
    <>
      <AdminTopBar
        title="Dashboard"
        subtitle="Welcome back — here's what's happening with your store today."
      />
      <div className="admin-page-content space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map((stat, i) => (
            <AdminStatCard
              key={stat.label}
              {...stat}
              iconName={statIconNames[i]}
              delay={i * 0.08}
            />
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-sm font-semibold text-violet-600 hover:text-violet-700"
              >
                View all
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
            <AdminDataTable
              data={recentOrders}
              keyField="id"
              columns={[
                { key: "id", header: "Order ID" },
                { key: "customer", header: "Customer" },
                { key: "amount", header: "Amount" },
                {
                  key: "status",
                  header: "Status",
                  render: (row) => <StatusBadge status={row.status as string} />,
                },
                { key: "date", header: "Date" },
              ]}
            />
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Quick Insights</h2>
            <ul className="mt-4 space-y-4">
              {[
                { label: "Conversion rate", value: "3.8%", color: "from-violet-500 to-purple-500" },
                { label: "Avg. order value", value: "₹1,842", color: "from-fuchsia-500 to-pink-500" },
                { label: "Return rate", value: "2.1%", color: "from-emerald-500 to-teal-500" },
                { label: "Cart abandonment", value: "68%", color: "from-amber-500 to-orange-500" },
              ].map((item) => (
                <li key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{item.label}</span>
                  <span
                    className={`rounded-lg bg-gradient-to-r ${item.color} px-2.5 py-1 text-sm font-bold text-white`}
                  >
                    {item.value}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 p-4 text-white">
              <p className="text-sm font-semibold">Peak sales hour</p>
              <p className="mt-1 text-2xl font-bold">7 PM – 9 PM</p>
              <p className="mt-2 text-xs text-violet-100">
                Schedule banner promos during this window for max impact.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
