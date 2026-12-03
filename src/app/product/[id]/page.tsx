import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import ProductDetails from "@/components/products/ProductDetails";
import { fetchProductByIdServer } from "@/lib/products";
import { getProductUrl } from "@/lib/productUrl";

export const revalidate = 60; // 60s fallback ISR edge cache

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const productId = Number(id);

  if (Number.isNaN(productId)) {
    return {
      title: "Product Not Found",
    };
  }

  const product = await fetchProductByIdServer(productId);
  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  const canonicalUrl = `https://www.mababa.store${getProductUrl(product)}`;

  const rawDesc =
    product.shortDescription ||
    product.descriptionDetails?.shortDescription ||
    product.description ||
    "";
  const cleanDesc = rawDesc.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

  return {
    title: `${product.name} | Ma Baba Cloth Store`,
    description: cleanDesc || `Buy ${product.name} online at Ma Baba Cloth Store.`,
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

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

  // 301 Permanent SEO Redirect to category-based canonical URL
  const canonicalPath = getProductUrl(product);
  if (canonicalPath && canonicalPath !== `/product/${productId}`) {
    redirect(canonicalPath);
  }

  return <ProductDetails product={product} />;
}
