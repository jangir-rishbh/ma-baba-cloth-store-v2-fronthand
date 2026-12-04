import type { ProductVariant } from "@/types/productVariant";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  categoryId?: number | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  parentCategoryName?: string | null;
  parentCategorySlug?: string | null;
  rootCategoryName?: string | null;
  rootCategorySlug?: string | null;
  category?: {
    id: number;
    name: string;
    slug: string;
    parentName?: string | null;
    parentSlug?: string | null;
    rootName?: string | null;
    rootSlug?: string | null;
  } | null;
  breadcrumbs?: { name: string; url: string }[];
  price: number | null; // Min price for variable products, or single price
  sellingPrice?: number | null;
  mrp?: number | null;
  costPrice?: number | null;
  pricingMode?: string | null;
  stock: number; // Total stock for variable products, or single stock
  image: string | null;
  media?: { url: string; isMain?: boolean }[];
  rating: number;
  isNew: boolean;
  isVariableProduct: boolean;
  discount?: number;
  originalPrice?: number | null;
  variants?: ProductVariant[];
  createdAt?: string;

  color?: string | null;
  selectedColor?: string | null;
  colorFamily?: string | null;

  slug?: string | null;
  url?: string | null;
  canonicalUrl?: string | null;
  brand?: string | null;
  status?: string | null;
  videoUrl?: string | null;

  inventory?: {
    sku?: string | null;
    manageStock?: boolean;
    stockQuantity?: number;
    lowStockThreshold?: number;
    stockStatus?: string;
  };
  sku?: string | null;

  shortDescription?: string | null;
  short_description?: string | null;
  fullDescription?: string | null;
  full_description?: string | null;
  countryOfOrigin?: string | null;
  packageWeight?: string | null;

  descriptionDetails?: {
    shortDescription?: string | null;
    short_description?: string | null;
    highlights?: string[];
    fullDescription?: string | null;
    full_description?: string | null;
    washCare?: string[];
    wash_care?: string[];
    packageContents?: string[];
    package_contents?: string[];
    specifications?: { key: string; value: string }[];
    countryOfOrigin?: string | null;
    country_of_origin?: string | null;
    packageWeight?: string | null;
  };

  policies?: {
    returnPolicy?: string | null;
    warrantyPeriod?: string | null;
    serviceBadges?: string[];
  };

  shipping?: {
    weight?: number | null;
    length?: number | null;
    width?: number | null;
    height?: number | null;
    shippingClass?: string | null;
    packageType?: string | null;
    fragile?: boolean;
    dispatchDays?: number;
    codEligible?: boolean;
    deliveryNote?: string | null;
    isFreeDelivery?: boolean;
  };
  isFreeDelivery?: boolean;
  shippingClass?: string | null;
  lowStockThreshold?: number | null;

  tax?: {
    taxClass?: string | null;
    gstRate?: number | null;
    hsnCode?: string | null;
    taxIncludedInPrice?: boolean;
  };

  seo?: {
    metaTitle?: string | null;
    metaDescription?: string | null;
    canonicalUrl?: string | null;
    keywords?: string[];
  };

  filters?: {
    fabric?: string | null;
    pattern?: string | null;
    sleeve?: string | null;
    neck?: string | null;
    fit?: string | null;
    occasion?: string | null;
    season?: string | null;
    colorFamily?: string | null;
  };
  tags?: string[];
  sizePricing?: Record<string, { mrp?: number | string; price?: number | string; costPrice?: number | string; sku?: string; stock?: number | string }> | null;
  sizeMeasurements?: Record<string, Record<string, string>> | null;
}

export interface PaginatedProductsResponse {
  success: boolean;
  data: Product[];
  products: Product[];
  pagination: PaginationMeta;
}

export type ProductVariableOption = {
  variableId: number;
  variableName: string;
  inputType: "select" | "checkbox";
  selected: string | string[];
};
