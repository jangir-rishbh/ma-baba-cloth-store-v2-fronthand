import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminDataTable from "@/admin/components/AdminDataTable";
import { inventory } from "@/admin/data/mock";

export default function AdminInventoryPage() {
  return (
    <>
      <AdminTopBar title="Inventory" subtitle="Monitor stock levels across warehouses." />
      <div className="admin-page-content p-6">
        <AdminDataTable
          data={inventory}
          keyField="sku"
          columns={[
            { key: "sku", header: "SKU" },
            { key: "product", header: "Product" },
            { key: "warehouse", header: "Warehouse" },
            {
              key: "qty",
              header: "Quantity",
              render: (row) => {
                const qty = row.qty as number;
                const reorder = row.reorder as number;
                const low = qty <= reorder;
                return (
                  <span className={low ? "font-semibold text-amber-600" : ""}>
                    {qty}
                    {low && qty > 0 && " ⚠"}
                    {qty === 0 && " — Out"}
                  </span>
                );
              },
            },
            { key: "reorder", header: "Reorder At" },
          ]}
        />
      </div>
    </>
  );
}
