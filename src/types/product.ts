import type { ProductVariant } from "@/types/productVariant";

export interface Product {
  id: number;
  name: string;
  description?: string;
  categoryId?: number | null;
  price: number | null; // Min price for variable products, or single price
  stock: number; // Total stock for variable products, or single stock
  image: string | null;
  rating: number;
  isNew: boolean;
  isVariableProduct: boolean;
  discount?: number;
  originalPrice?: number | null;
  variants?: ProductVariant[];
  createdAt?: string;
}

export type ProductVariableOption = {
  variableId: number;
  variableName: string;
  inputType: "select" | "checkbox";
  selected: string | string[];
};
