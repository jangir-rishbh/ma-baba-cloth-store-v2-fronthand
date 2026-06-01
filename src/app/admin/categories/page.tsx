import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminDataTable from "@/admin/components/AdminDataTable";
import AdminPageActions from "@/admin/components/AdminPageActions";
import StatusBadge from "@/admin/components/StatusBadge";
import { categories } from "@/admin/data/mock";

export default function AdminCategoriesPage() {
  return (
    <>
      <AdminTopBar title="Categories" subtitle="Organize products into collections." />
      <div className="admin-page-content space-y-5 p-6">
        <div className="flex justify-end">
          <AdminPageActions label="Add Category" />
        </div>
        <AdminDataTable
          data={categories}
          keyField="slug"
          columns={[
            { key: "name", header: "Category" },
            { key: "slug", header: "Slug" },
            { key: "products", header: "Products" },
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
