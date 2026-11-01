import { notFound } from "next/navigation";
import ProductDetails from "@/components/products/ProductDetails";
import { fetchProductByIdServer, fetchProductsServer } from "@/lib/products";

export const revalidate = 60; // 1 minute ISR cache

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

  // Fetch only up to 9 products in the category (to display 8 similar products)
  const categoryProducts = product.categoryId
    ? await fetchProductsServer({ categoryId: product.categoryId, limit: 9 })
    : await fetchProductsServer({ limit: 9 });

  const similarProducts = categoryProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 8);

  return (
    <ProductDetails product={product} similarProducts={similarProducts} />
  );
}
