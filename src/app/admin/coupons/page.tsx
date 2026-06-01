import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminDataTable from "@/admin/components/AdminDataTable";
import AdminPageActions from "@/admin/components/AdminPageActions";
import StatusBadge from "@/admin/components/StatusBadge";
import { coupons } from "@/admin/data/mock";

export default function AdminCouponsPage() {
  return (
    <>
      <AdminTopBar title="Coupons" subtitle="Create and manage discount codes." />
      <div className="admin-page-content space-y-5 p-6">
        <div className="flex justify-end">
          <AdminPageActions label="Create Coupon" />
        </div>
        <AdminDataTable
          data={coupons}
          keyField="code"
          columns={[
            { key: "code", header: "Code" },
            { key: "discount", header: "Discount" },
            { key: "uses", header: "Usage" },
            { key: "expires", header: "Expires" },
            {
              key: "status",
              header: "Status",
              render: (row) => <StatusBadge status={row.status as string} />,
            },
          ]}
        />
      </div>
    </>
  );
}
