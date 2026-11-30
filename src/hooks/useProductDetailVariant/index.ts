"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Product } from "@/types/product";
import type { ProductVariant, VariantSize } from "@/types/productVariant";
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
    (product.isVariableProduct || product.variants?.some((v) => v.sizes?.length)) &&
      product.variants?.length
  );

  const fallbackColor = useMemo(() => {
    return (
      product.color ||
      product.colorFamily ||
      product.selectedColor ||
      (product.filters as any)?.color_family ||
      (product.filters as any)?.colorFamily ||
      ""
    );
  }, [product.color, product.colorFamily, product.selectedColor, product.filters]);

  const colorKey = useMemo(
    () => {
      const derived = product.variants ? getColorAttributeKey(product.variants) : null;
      if (derived) return derived;
      if (fallbackColor) return "Color";
      return null;
    },
    [product.variants, fallbackColor]
  );

  const sizeKey = useMemo(
    () =>
      isVariableProduct && product.variants
        ? getSizeAttributeKey(product.variants)
        : null,
    [isVariableProduct, product.variants]
  );

  // Detect if this product uses the new embedded sizes system
  const usesEmbeddedSizes = useMemo(
    () =>
      Boolean(product.variants?.some((v) => v.sizes && v.sizes.length > 0)),
    [product.variants]
  );

  const colorOptions = useMemo(
    () => {
      let opts: string[] = [];
      if (colorKey && product.variants?.length) {
        opts = getAttributeOptions(product.variants, colorKey);
      }
      if (opts.length === 0 && Array.isArray((product as any).colors) && (product as any).colors.length > 0) {
        opts = (product as any).colors;
      }
      if (opts.length === 0 && fallbackColor) {
        opts = [fallbackColor];
      }
      return Array.from(new Set(opts.filter(Boolean)));
    },
    [colorKey, product.variants, product, fallbackColor]
  );

  const sizeOptions = useMemo(
    () =>
      sizeKey && product.variants && !usesEmbeddedSizes
        ? getAttributeOptions(product.variants, sizeKey)
        : [],
    [sizeKey, product.variants, usesEmbeddedSizes]
  );

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (!product.variants?.length) {
      if (fallbackColor) setSelectedColor(fallbackColor);
      return;
    }
    const withImage = product.variants.find((v) => v.images?.[0] || v.image?.trim());
    const defaultVariant = withImage ?? product.variants[0];
    if (colorKey && defaultVariant.attributes?.[colorKey]) {
      setSelectedColor(defaultVariant.attributes[colorKey]);
    } else if (colorOptions.length > 0) {
      setSelectedColor(colorOptions[0]);
    } else {
      setSelectedColor(fallbackColor || "");
    }
    if (!usesEmbeddedSizes && sizeKey && defaultVariant.attributes?.[sizeKey]) {
      setSelectedSize(defaultVariant.attributes[sizeKey]);
    } else if (!usesEmbeddedSizes) {
      setSelectedSize(sizeOptions[0] ?? "");
    } else {
      setSelectedSize("");
    }
  }, [product.id, isVariableProduct, usesEmbeddedSizes, colorKey, fallbackColor, colorOptions.join("|"), sizeOptions.join("|")]);

  const selectedAttributes = useMemo(() => {
    const attrs: Record<string, string> = {};
    if (colorKey && selectedColor) attrs[colorKey] = selectedColor;
    if (sizeKey && selectedSize && !usesEmbeddedSizes) attrs[sizeKey] = selectedSize;
    return attrs;
  }, [colorKey, sizeKey, selectedColor, selectedSize, usesEmbeddedSizes]);

  const activeVariant = useMemo((): ProductVariant | null => {
    if (!product.variants?.length) return null;

    if (!isVariableProduct) {
      return product.variants[0] ?? null;
    }

    if (usesEmbeddedSizes) {
      // Find variant by color only
      if (colorKey && selectedColor) {
        return getVariantByColor(product.variants, selectedColor, colorKey);
      }
      return product.variants[0] ?? null;
    }

    const matched = findMatchingVariant(product.variants, selectedAttributes);
    if (matched) return matched;
    if (selectedColor && colorKey) {
      return getVariantByColor(product.variants, selectedColor, colorKey);
    }
    return product.variants[0] ?? null;
  }, [isVariableProduct, product.variants, selectedAttributes, selectedColor, colorKey, usesEmbeddedSizes]);

  // Get sizes for the selected variant (embedded sizes system) with defensive deduplication
  const variantSizes = useMemo((): VariantSize[] => {
    const target = activeVariant || product.variants?.[0];
    if (!target?.sizes) return [];
    const seen = new Set<string>();
    const uniqueSizes: VariantSize[] = [];
    for (const s of target.sizes) {
      const sizeKey = (s.size || (s as any).sizeName || "").trim().toUpperCase();
      if (sizeKey && !seen.has(sizeKey)) {
        seen.add(sizeKey);
        uniqueSizes.push(s);
      }
    }
    return uniqueSizes;
  }, [activeVariant, product.variants]);

  // Filter available (in-stock) sizes
  const availableSizes = useMemo((): VariantSize[] => {
    return variantSizes.filter((s) => s.stock > 0);
  }, [variantSizes]);

  // Clear selected size when color changes (or auto-select if single size available)
  useEffect(() => {
    if (usesEmbeddedSizes) {
      if (variantSizes.length === 1) {
        setSelectedSize(variantSizes[0].size);
      } else {
        setSelectedSize("");
      }
    }
  }, [selectedColor, usesEmbeddedSizes, variantSizes]);

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [activeVariant?.id]);

  const variantImages = useMemo(() => {
    const target = activeVariant || product.variants?.[0];
    if (target) {
      const g = getVariantGallery(target);
      if (g.length > 0) return g;
    }
    return [];
  }, [activeVariant, product.variants]);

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

  const selectedSizeData = useMemo((): VariantSize | null => {
    if (!selectedSize || !variantSizes.length) return null;
    return (
      variantSizes.find(
        (s) => s.size === selectedSize || (s as any).sizeName === selectedSize
      ) ?? null
    );
  }, [selectedSize, variantSizes]);

  const currentPrice = useMemo(() => {
    if (selectedSize) {
      if (selectedSizeData?.price != null && Number(selectedSizeData.price) > 0) {
        return Number(selectedSizeData.price);
      }
      if (product.sizePricing?.[selectedSize]?.price != null) {
        const p = Number(product.sizePricing[selectedSize].price);
        if (!isNaN(p) && p > 0) return p;
      }
    }
    return activeVariant?.price ?? product.price ?? 0;
  }, [selectedSize, selectedSizeData, product.sizePricing, activeVariant?.price, product.price]);

  const currentMrp = useMemo(() => {
    if (selectedSize) {
      if (selectedSizeData?.mrp != null && Number(selectedSizeData.mrp) > 0) {
        return Number(selectedSizeData.mrp);
      }
      if (product.sizePricing?.[selectedSize]?.mrp != null) {
        const m = Number(product.sizePricing[selectedSize].mrp);
        if (!isNaN(m) && m > 0) return m;
      }
    }
    return (
      activeVariant?.mrp && activeVariant.mrp > 0
        ? activeVariant.mrp
        : (product.mrp ?? product.originalPrice ?? null)
    );
  }, [selectedSize, selectedSizeData, product.sizePricing, activeVariant?.mrp, product.mrp, product.originalPrice]);

  // For embedded sizes, stock depends on selected size
  const displayStock = useMemo(() => {
    if (usesEmbeddedSizes && selectedSize) {
      const found = variantSizes.find((s) => s.size === selectedSize);
      return found?.stock ?? 0;
    }
    if (usesEmbeddedSizes && !selectedSize) {
      return activeVariant?.stock ?? product.stock ?? 0;
    }
    return activeVariant?.stock ?? product.stock ?? 0;
  }, [usesEmbeddedSizes, selectedSize, variantSizes, activeVariant, product.stock]);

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
      if (sizeKey && variant.attributes[sizeKey] && !usesEmbeddedSizes) {
        setSelectedSize(variant.attributes[sizeKey]);
      }
    },
    [product.variants, colorKey, sizeKey, usesEmbeddedSizes]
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
    currentMrp,
    selectedSizeData,
    activeVariant,
    variantImages,
    displayStock,
    outOfStock,
    selectColor,
    selectSize,
    selectThumbnail,
    selectImageIndex,
    variantThumbnails,
    // New: embedded sizes
    usesEmbeddedSizes,
    variantSizes,
    availableSizes,
  };
}
