import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminProductsManager from "@/admin/components/products/AdminProductsManager";

export default function AdminProductsPage() {
  return (
    <>
      <AdminTopBar
        title="Products"
        subtitle="Manage your product catalog — add new or edit existing items."
      />
      <AdminProductsManager />
    </>
  );
}
