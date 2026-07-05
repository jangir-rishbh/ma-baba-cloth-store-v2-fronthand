import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminProductsManager from "@/admin/components/products/AdminProductsManager";

export default function AdminProductsPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <AdminTopBar
        title="Products"
        subtitle="Manage your product catalog — add new or edit existing items."
      />
      <AdminProductsManager />
    </div>
  );
}
