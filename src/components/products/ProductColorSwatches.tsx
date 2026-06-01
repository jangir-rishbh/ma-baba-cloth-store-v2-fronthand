"use client";

import type { ProductVariant } from "@/types/productVariant";
import {
  colorNameToSwatchStyle,
  getVariantByColor,
  resolveVariantImage,
} from "@/lib/variations";

type ProductColorSwatchesProps = {
  colors: string[];
  selectedColor: string;
  colorKey: string | null;
  variants: ProductVariant[];
  fallbackImage: string | null;
  onSelectColor: (color: string) => void;
  size?: "sm" | "lg";
};

export default function ProductColorSwatches({
  colors,
  selectedColor,
  colorKey,
  variants,
  fallbackImage,
  onSelectColor,
  size = "lg",
}: ProductColorSwatchesProps) {
  if (colors.length === 0) return null;

  const dim = size === "lg" ? "h-10 w-10" : "h-6 w-6";

  return (
    <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Select color">
      {colors.map((color) => {
        const variant = getVariantByColor(variants, color, colorKey);
        const thumb = resolveVariantImage(variant, fallbackImage);
        const isSelected = selectedColor === color;
        const swatchStyle = colorNameToSwatchStyle(color);
        const hasThumb = Boolean(variant?.image?.trim());

        return (
          <button
            key={color}
            type="button"
            title={color}
            aria-label={`Color ${color}`}
            aria-pressed={isSelected}
            onClick={() => onSelectColor(color)}
            className={`relative ${dim} rounded-full border-2 transition-all duration-200 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 ${
              isSelected
                ? "border-gray-900 scale-105 shadow-md ring-1 ring-gray-900/20"
                : "border-gray-200 hover:border-gray-400"
            }`}
          >
            <span
              className="absolute inset-1 rounded-full overflow-hidden"
              style={
                hasThumb
                  ? {
                      backgroundImage: `url(${thumb})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : swatchStyle
              }
            />
            {isSelected && (
              <span className="absolute inset-0 rounded-full ring-2 ring-inset ring-white/80 pointer-events-none" />
            )}
          </button>
        );
      })}
    </div>
  );
}
