"use client";

import type { ProductVariant } from "@/types/productVariant";
import { getVariantImageForColor } from "@/lib/variations";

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
}: ProductColorSwatchesProps) {
  if (colors.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-3" role="group" aria-label="Select color">
      {colors.map((color) => {
        const colorImage = getVariantImageForColor(variants, color, colorKey);
        const thumb = colorImage || variants?.[0]?.images?.[0] || variants?.[0]?.image || fallbackImage || "";
        const isSelected = selectedColor?.trim().toLowerCase() === color?.trim().toLowerCase();

        return (
          <button
            key={color}
            type="button"
            title={color}
            aria-label={`Color ${color}`}
            aria-pressed={isSelected}
            onClick={() => onSelectColor(color)}
            className={`shrink-0 overflow-hidden rounded-[7px] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-500 focus-visible:ring-offset-2 ${
              isSelected
                ? "border-2 border-black shadow-md"
                : "border border-gray-200 hover:border-gray-400"
            }`}
            style={{ width: 70, height: 90 }}
          >
            {thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumb}
                alt={color}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center bg-gray-100 text-[10px] font-medium text-gray-500">
                {color}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
