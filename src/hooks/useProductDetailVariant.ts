"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Product } from "@/types/product";
import type { ProductVariant } from "@/types/productVariant";
import {
  findMatchingVariant,
  getAttributeOptions,
  getColorAttributeKey,
  getSizeAttributeKey,
  getVariantByColor,
  resolveVariantImage,
} from "@/lib/variations";

export function useProductDetailVariant(product: Product) {
  const isVariableProduct = Boolean(
    product.isVariableProduct && product.variants?.length
  );

  const colorKey = useMemo(
    () =>
      isVariableProduct && product.variants
        ? getColorAttributeKey(product.variants)
        : null,
    [isVariableProduct, product.variants]
  );

  const sizeKey = useMemo(
    () =>
      isVariableProduct && product.variants
        ? getSizeAttributeKey(product.variants)
        : null,
    [isVariableProduct, product.variants]
  );

  const colorOptions = useMemo(
    () =>
      colorKey && product.variants
        ? getAttributeOptions(product.variants, colorKey)
        : [],
    [colorKey, product.variants]
  );

  const sizeOptions = useMemo(
    () =>
      sizeKey && product.variants
        ? getAttributeOptions(product.variants, sizeKey)
        : [],
    [sizeKey, product.variants]
  );

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");

  useEffect(() => {
    if (!isVariableProduct) return;
    setSelectedColor(colorOptions[0] ?? "");
    setSelectedSize(sizeOptions[0] ?? "");
  }, [product.id, isVariableProduct, colorOptions.join("|"), sizeOptions.join("|")]);

  const selectedAttributes = useMemo(() => {
    const attrs: Record<string, string> = {};
    if (colorKey && selectedColor) attrs[colorKey] = selectedColor;
    if (sizeKey && selectedSize) attrs[sizeKey] = selectedSize;
    return attrs;
  }, [colorKey, sizeKey, selectedColor, selectedSize]);

  const activeVariant = useMemo((): ProductVariant | null => {
    if (!isVariableProduct || !product.variants?.length) return null;
    const matched = findMatchingVariant(product.variants, selectedAttributes);
    if (matched) return matched;
    if (selectedColor && colorKey) {
      return getVariantByColor(product.variants, selectedColor, colorKey);
    }
    return product.variants[0] ?? null;
  }, [isVariableProduct, product.variants, selectedAttributes, selectedColor, colorKey]);

  const currentImage = useMemo(
    () => resolveVariantImage(activeVariant, product.image),
    [activeVariant, product.image]
  );

  const currentPrice = activeVariant?.price ?? product.price;
  const displayStock = activeVariant?.stock ?? product.stock ?? 0;
  const outOfStock = displayStock <= 0;

  const selectColor = useCallback((color: string) => {
    setSelectedColor(color);
  }, []);

  const selectSize = useCallback((size: string) => {
    setSelectedSize(size);
  }, []);

  const variantThumbnails = useMemo(() => {
    if (!product.variants?.length) return [product.image];
    const seen = new Set<string>();
    const urls: string[] = [];
    for (const v of product.variants) {
      const url = resolveVariantImage(v, product.image);
      if (!seen.has(url)) {
        seen.add(url);
        urls.push(url);
      }
    }
    return urls.length ? urls : [product.image];
  }, [product.variants, product.image]);

  return {
    isVariableProduct,
    colorKey,
    sizeKey,
    colorOptions,
    sizeOptions,
    selectedColor,
    selectedSize,
    currentImage,
    currentPrice,
    activeVariant,
    displayStock,
    outOfStock,
    selectColor,
    selectSize,
    variantThumbnails,
  };
}
