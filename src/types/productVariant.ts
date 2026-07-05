export type ProductVariant = {
  id: number;
  productId: number;
  price: number;
  stock: number;
  image: string | null;
  images: string[];
  sortOrder: number;
  attributes: Record<string, string>;
};

export type ProductVariantPayload = {
  price: number;
  stock: number;
  image?: string | null;
  images?: string[];
  sortOrder?: number;
};

export type VariantImageSlot = {
  id: string;
  url: string;
  file: File | null;
};

export type VariationFormRow = {
  id: string;
  attributes: Record<string, string>;
  price: string;
  stock: string;
  image: string;
  imageFile?: File | null;
  imageSlots?: VariantImageSlot[];
};

