import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductDetails from "@/components/products/ProductDetails";
import { fetchProductByIdServer } from "@/lib/products";

export const revalidate = 3600; // 1-hour ISR edge cache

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

  const title = product.name;
  const description =
    product.description ||
    `Buy ${product.name} online at the best price from Ma Baba Cloth Store. Authentic fabrics & fast delivery.`;
  const canonicalUrl = `https://www.mababa.store/product/${product.id}`;
  const imageUrl = product.image || "/logo.png";

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${product.name} | Ma Baba Cloth Store`,
      description,
      url: canonicalUrl,
      siteName: "Ma Baba Cloth Store",
      type: "website",
      images: [
        {
          url: imageUrl,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Ma Baba Cloth Store`,
      description,
      images: [imageUrl],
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

  // Fast single product fetch (no blocking waterfall!)
  const product = await fetchProductByIdServer(productId);

  if (!product) {
    notFound();
  }

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image || "https://www.mababa.store/logo.png",
    description: product.description || product.name,
    sku: (product as any).sku || `MB-PROD-${product.id}`,
    brand: {
      "@type": "Brand",
      name: "Ma Baba Cloth Store",
    },
    offers: {
      "@type": "Offer",
      url: `https://www.mababa.store/product/${product.id}`,
      priceCurrency: "INR",
      price: product.price,
      availability:
        (product.stock ?? 1) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Ma Baba Cloth Store",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetails product={product} />
    </>
  );
}
