import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminDataTable from "@/admin/components/AdminDataTable";
import AdminPageActions from "@/admin/components/AdminPageActions";
import StatusBadge from "@/admin/components/StatusBadge";
import { users } from "@/admin/data/mock";

export default function AdminUsersPage() {
  return (
    <>
      <AdminTopBar title="Users" subtitle="View and manage registered customers." />
      <div className="admin-page-content space-y-5 p-6">
        <div className="flex justify-end">
          <AdminPageActions label="Invite User" />
        </div>
        <AdminDataTable
          data={users}
          keyField="id"
          columns={[
            { key: "id", header: "ID" },
            { key: "name", header: "Name" },
            { key: "email", header: "Email" },
            { key: "orders", header: "Orders" },
            { key: "joined", header: "Joined" },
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
