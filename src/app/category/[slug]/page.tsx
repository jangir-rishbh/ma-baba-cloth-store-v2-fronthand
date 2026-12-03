import { notFound } from "next/navigation";
import type { Metadata } from "next";
import InfiniteProductGrid from "@/components/products/InfiniteProductGrid";
import { fetchCategoryBySlugServer, fetchPaginatedProductsServer } from "@/lib/products";

export const revalidate = 60; // 60s fallback ISR cache

const SPECIAL_CATEGORY_SLUGS: Record<string, { id: number; name: string }> = {
  men: { id: 1, name: "Men" },
  women: { id: 2, name: "Women" },
  kids: { id: 3, name: "Kids" },
  footwear: { id: 4, name: "Footwear" },
  shoes: { id: 4, name: "Footwear" },
  accessories: { id: 5, name: "Accessories" },
  "new-arrivals": { id: 0, name: "New Arrivals" },
  sale: { id: 0, name: "Sale" },
};

async function resolveCategoryForSlug(slug: string): Promise<{ id: number; name: string } | null> {
  const lower = slug.toLowerCase();
  const dynamic = await fetchCategoryBySlugServer(lower);
  if (dynamic) {
    return { id: dynamic.id, name: dynamic.name };
  }
  return SPECIAL_CATEGORY_SLUGS[lower] || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await resolveCategoryForSlug(slug);

  if (!category) {
    return {
      title: "Collection Not Found",
    };
  }

  const title = `${category.name} Collection`;
  const description = `Shop authentic and premium ${category.name.toLowerCase()} collection at Ma Baba Cloth Store. Everyday comfort and festive elegance with best prices.`;
  const canonicalUrl = `https://www.mababa.store/category/${slug.toLowerCase()}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${category.name} Collection | Ma Baba Cloth Store`,
      description,
      url: canonicalUrl,
      siteName: "Ma Baba Cloth Store",
      type: "website",
      images: [
        {
          url: "/logo.png",
          width: 1200,
          height: 1200,
          alt: `${category.name} Collection - Ma Baba Cloth Store`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.name} Collection | Ma Baba Cloth Store`,
      description,
      images: ["/logo.png"],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await resolveCategoryForSlug(slug);

  if (!category) {
    notFound();
  }

  const lowerSlug = slug.toLowerCase();
  const isNewFilter = lowerSlug === "new-arrivals";
  const isSaleFilter = lowerSlug === "sale";

  // Fetch initial batch of 12 items server-side for instant initial render & SEO
  const { products, pagination } = await fetchPaginatedProductsServer({
    categoryId: category.id > 0 ? category.id : undefined,
    isNew: isNewFilter || undefined,
    onSale: isSaleFilter || undefined,
    page: 1,
    limit: 12,
  });

  return (
    <div className="py-12 px-4 md:px-8 bg-gray-50 min-h-screen">
      <div className="container mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-black text-gray-900 tracking-tight uppercase">
            {category.name} <span className="text-orange-600">Collection</span>
          </h1>
          <p className="text-gray-500 mt-2 font-medium tracking-wide">
            Browse our premium selection of {category.name.toLowerCase()} wear.
          </p>
        </div>

        <InfiniteProductGrid
          initialProducts={products}
          initialPagination={pagination}
          categoryId={category.id > 0 ? category.id : undefined}
          isNew={isNewFilter || undefined}
          onSale={isSaleFilter || undefined}
          gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        />
      </div>
    </div>
  );
}
