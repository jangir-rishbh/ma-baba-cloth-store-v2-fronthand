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
  getVariantGallery,
  getVariantImages,
  resolveDetailPageImage,
  type VariantThumbnail,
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
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (!isVariableProduct || !product.variants?.length) return;
    const withImage = product.variants.find((v) => v.images?.[0] || v.image?.trim());
    const defaultVariant = withImage ?? product.variants[0];
    if (colorKey && defaultVariant.attributes[colorKey]) {
      setSelectedColor(defaultVariant.attributes[colorKey]);
    } else {
      setSelectedColor(colorOptions[0] ?? "");
    }
    if (sizeKey && defaultVariant.attributes[sizeKey]) {
      setSelectedSize(defaultVariant.attributes[sizeKey]);
    } else {
      setSelectedSize(sizeOptions[0] ?? "");
    }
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

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [activeVariant?.id]);

  const variantImages = useMemo(
    () => (isVariableProduct ? getVariantGallery(activeVariant) : []),
    [isVariableProduct, activeVariant]
  );

  const currentImage = useMemo(
    () => {
      if (variantImages.length > 0) {
        return variantImages[currentImageIndex] || variantImages[0];
      }
      return isVariableProduct
        ? resolveDetailPageImage(activeVariant, product.image)
        : product.image || "";
    },
    [variantImages, currentImageIndex, isVariableProduct, activeVariant, product.image]
  );

  const currentPrice = activeVariant?.price ?? product.price;
  const displayStock = activeVariant?.stock ?? product.stock ?? 0;
  const outOfStock = displayStock <= 0;

  const selectImageIndex = useCallback((index: number) => {
    setCurrentImageIndex(index);
  }, []);

  const selectColor = useCallback((color: string) => {
    setSelectedColor(color);
  }, []);

  const selectSize = useCallback((size: string) => {
    setSelectedSize(size);
  }, []);

  const selectThumbnail = useCallback(
    (thumb: VariantThumbnail) => {
      if (!product.variants?.length) return;
      const variant = product.variants.find((v) => v.id === thumb.variantId);
      if (!variant) return;
      if (colorKey && variant.attributes[colorKey]) {
        setSelectedColor(variant.attributes[colorKey]);
      }
      if (sizeKey && variant.attributes[sizeKey]) {
        setSelectedSize(variant.attributes[sizeKey]);
      }
    },
    [product.variants, colorKey, sizeKey]
  );

  const variantThumbnails = useMemo((): VariantThumbnail[] => {
    if (!product.variants?.length) return [];
    return getVariantImages(product.variants);
  }, [product.variants]);

  return {
    isVariableProduct,
    colorKey,
    sizeKey,
    colorOptions,
    sizeOptions,
    selectedColor,
    selectedSize,
    currentImage,
    currentImageIndex,
    currentPrice,
    activeVariant,
    variantImages,
    displayStock,
    outOfStock,
    selectColor,
    selectSize,
    selectThumbnail,
    selectImageIndex,
    variantThumbnails,
  };
}
