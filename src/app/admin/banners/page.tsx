import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminDataTable from "@/admin/components/AdminDataTable";
import AdminPageActions from "@/admin/components/AdminPageActions";
import StatusBadge from "@/admin/components/StatusBadge";
import { banners } from "@/admin/data/mock";

export default function AdminBannersPage() {
  return (
    <>
      <AdminTopBar title="Banners" subtitle="Manage homepage and promotional banners." />
      <div className="admin-page-content space-y-5 p-6">
        <div className="flex justify-end">
          <AdminPageActions label="Add Banner" />
        </div>
        <AdminDataTable
          data={banners}
          keyField="id"
          columns={[
            { key: "id", header: "ID" },
            { key: "title", header: "Title" },
            { key: "placement", header: "Placement" },
            {
              key: "status",
              header: "Status",
              render: (row) => <StatusBadge status={row.status as string} />,
            },
            { key: "clicks", header: "Clicks" },
          ]}
        />
      </div>
    </>
  );
}
