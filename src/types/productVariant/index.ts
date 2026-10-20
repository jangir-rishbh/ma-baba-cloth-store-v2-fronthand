export type VariantSize = {
  size: string;
  stock: number;
};

export type ProductVariant = {
  id: number;
  productId: number;
  price: number;
  mrp?: number | null;
  stock: number;
  image: string | null;
  images: string[];
  sortOrder: number;
  attributes: Record<string, string>;
  sizes?: VariantSize[];
};

export type ProductVariantPayload = {
  price: number;
  stock: number;
  image?: string | null;
  images?: string[];
  sortOrder?: number;
  sizes?: VariantSize[];
};

export type VariantImageSlot = {
  id: string;
  url: string;
  file: File | null;
};

export type VariantSizeForm = {
  id: string;
  size: string;
  stock: string;
};

export type VariationFormRow = {
  id: string;
  attributes: Record<string, string>;
  price: string;
  stock: string;
  image: string;
  imageFile?: File | null;
  imageSlots?: VariantImageSlot[];
  sizes?: VariantSizeForm[];
};

