import AdminOrderDetailView from "@/admin/components/orders/AdminOrderDetail";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <AdminOrderDetailView orderId={id} />;
}
