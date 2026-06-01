import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminVariablesManager from "@/admin/components/variables/AdminVariablesManager";

export default function AdminVariablesPage() {
  return (
    <>
      <AdminTopBar
        title="Variables"
        subtitle="Define product options such as size, color, and material."
      />
      <AdminVariablesManager />
    </>
  );
}
