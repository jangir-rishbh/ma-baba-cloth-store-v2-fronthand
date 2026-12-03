import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductDetails from "@/components/products/ProductDetails";
import { fetchProductBySlugServer } from "@/lib/products";
import { getProductUrl } from "@/lib/productUrl";

export const revalidate = 60; // 60s fallback ISR edge cache

interface Props {
  params: Promise<{
    category: string;
    subcategory: string;
    slug: string;
  }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchProductBySlugServer(slug);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  const title = product.name;
  const rawDesc =
    product.shortDescription ||
    product.descriptionDetails?.shortDescription ||
    product.description ||
    "";
  const cleanDesc = rawDesc.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  const description =
    cleanDesc ||
    `Buy ${product.name} online at the best price from Ma Baba Cloth Store. Authentic fabrics & fast delivery.`;
  const canonicalUrl = `https://www.mababa.store${getProductUrl(product)}`;
  const imageUrl = product.image || "/logo.png";

  return {
    title: `${title} | Ma Baba Cloth Store`,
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

export default async function CategoryProductPage({ params }: Props) {
  const { category, subcategory, slug } = await params;
  const product = await fetchProductBySlugServer(slug);

  if (!product) {
    notFound();
  }

  const canonicalUrl = `https://www.mababa.store${getProductUrl(product)}`;

  const rawJsonLdDesc = (
    product.shortDescription ||
    product.description ||
    product.name
  ).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image || "https://www.mababa.store/logo.png",
    description: rawJsonLdDesc || product.name,
    sku: (product as any).sku || `MB-PROD-${product.id}`,
    brand: {
      "@type": "Brand",
      name: product.brand || "Ma Baba Cloth Store",
    },
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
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

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.mababa.store",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: category.toUpperCase(),
        item: `https://www.mababa.store/category/${category}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: subcategory.replace(/-/g, " ").toUpperCase(),
        item: `https://www.mababa.store/category/${category}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: product.name,
        item: canonicalUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      <ProductDetails product={product} />
    </>
  );
}
