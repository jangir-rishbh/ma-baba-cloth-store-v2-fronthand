import { notFound } from "next/navigation";
import ProductDetails from "@/components/products/ProductDetails";
import { fetchProductByIdServer } from "@/lib/products";

export const revalidate = 3600; // 1-hour ISR edge cache

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number(id);

  if (Number.isNaN(productId)) {
    notFound();
  }

  // Fast single product fetch (no blocking waterfall!)
  const product = await fetchProductByIdServer(productId);

  if (!product) {
    notFound();
  }

  return (
    <ProductDetails product={product} />
  );
}
