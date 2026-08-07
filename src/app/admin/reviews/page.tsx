import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminDataTable from "@/admin/components/AdminDataTable";
import RatingStars from "@/admin/components/RatingStars";
import { reviews } from "@/admin/data/mock";

export default function AdminReviewsPage() {
  return (
    <>
      <AdminTopBar title="Reviews" subtitle="Moderate customer product reviews." />
      <div className="admin-page-content p-6">
        <AdminDataTable
          data={reviews}
          keyField="id"
          columns={[
            { key: "product", header: "Product" },
            { key: "user", header: "Customer" },
            {
              key: "rating",
              header: "Rating",
              render: (row) => <RatingStars rating={row.rating as number} />,
            },
            { key: "comment", header: "Comment" },
            { key: "date", header: "Date" },
          ]}
        />
      </div>
    </>
  );
}
