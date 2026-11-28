import type { Product } from "@/types/product";

/**
 * Generates an SEO-optimized category hierarchy product URL
 * e.g. /men/suits/classic-black-slim-fit-suit
 */
export function getProductUrl(
  product:
    | Product
    | {
        id?: number | null;
        slug?: string | null;
        url?: string | null;
        canonicalUrl?: string | null;
        rootCategorySlug?: string | null;
        categorySlug?: string | null;
        category?: { slug?: string; rootSlug?: string; parentSlug?: string } | null;
      }
    | null
    | undefined
): string {
  if (!product) return "/category/men";

  if (product.url) return product.url;
  if (product.canonicalUrl) return product.canonicalUrl;

  const slug = product.slug?.trim();
  if (slug) {
    const root = (
      product.rootCategorySlug ||
      product.category?.rootSlug ||
      "men"
    ).toLowerCase();

    const rawSub = (
      product.categorySlug ||
      product.category?.slug ||
      "collection"
    ).toLowerCase();

    const sub = rawSub.startsWith(`${root}-`)
      ? rawSub.slice(root.length + 1)
      : rawSub;

    return `/${root}/${sub}/${slug}`;
  }

  return `/product/${product.id || 0}`;
}
