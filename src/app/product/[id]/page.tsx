import { dummyProducts } from "@/data/products";
import { notFound } from "next/navigation";
import ProductDetails from "@/components/products/ProductDetails";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = dummyProducts.find((p) => p.id === Number(id));

  if (!product) {
    notFound();
  }

  // Convert dummy product rating from string to number if necessary (types check)
  const productWithNumericRating = {
    ...product,
    rating: Number(product.rating)
  };

  return <ProductDetails product={productWithNumericRating} />;
}
