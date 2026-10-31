import { notFound } from "next/navigation";
import ProductDetails from "@/components/products/ProductDetails";
import { fetchProductByIdServer, fetchProductsServer } from "@/lib/products";

export const dynamic = "force-dynamic";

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

  const product = await fetchProductByIdServer(productId);

  if (!product) {
    notFound();
  }

  const categoryProducts = product.categoryId
    ? await fetchProductsServer(product.categoryId)
    : await fetchProductsServer();

  const similarProducts = categoryProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 8);

  return (
    <ProductDetails product={product} similarProducts={similarProducts} />
  );
}
