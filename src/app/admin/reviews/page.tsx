import AdminTopBar from "@/admin/components/AdminTopBar";
import AdminDataTable from "@/admin/components/AdminDataTable";
import { reviews } from "@/admin/data/mock";
import { Star } from "lucide-react";

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${
            i < rating ? "fill-amber-400 text-amber-400" : "text-slate-200"
          }`}
        />
      ))}
    </div>
  );
}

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
