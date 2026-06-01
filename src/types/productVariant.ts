export type ProductVariant = {
  id: number;
  productId: number;
  price: number;
  stock: number;
  image: string | null;
  sortOrder: number;
  attributes: Record<string, string>;
};

export type ProductVariantPayload = {
  price: number;
  stock: number;
  image?: string | null;
  sortOrder?: number;
};

export type VariationFormRow = {
  id: string;
  attributes: Record<string, string>;
  price: string;
  stock: string;
  image: string;
  imageFile?: File | null;
};
