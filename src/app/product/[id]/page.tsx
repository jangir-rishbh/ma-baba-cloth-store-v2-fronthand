import { dummyProducts } from "@/data/products";
import { notFound } from "next/navigation";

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

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12 md:px-8">
      <div className="container mx-auto">
        <h1 className="text-3xl font-black text-gray-900">{product.name}</h1>
        <p className="mt-2 text-orange-600">{product.category}</p>
        <p className="mt-4 text-2xl font-black">₹{product.price}</p>
      </div>
    </div>
  );
}
