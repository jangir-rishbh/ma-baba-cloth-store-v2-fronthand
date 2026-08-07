export type AdminProduct = {
  id: number;
  name: string;
  description?: string;
  categoryId: number | null;
  price: number;
  stock: number;
  isVariableProduct?: boolean;
  status: "Active" | "Low Stock" | "Out of Stock";
  image: string | null;
  imageCount: number;
  discount?: number;
  variants?: import("@/types/productVariant").ProductVariant[];
  createdAt?: string;
};

export type ProductModalMode =
  | "add"
  | "edit"
  | "delete"
  | "images"
  | "price"
  | "stock"
  | "discount"
  | null;
