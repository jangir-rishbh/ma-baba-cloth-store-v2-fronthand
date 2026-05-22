"use client";

import Image from "next/image";
import { Minus, Plus, Star, Trash2 } from "lucide-react";
import type { CartItem } from "@/lib/api";

interface CartItemCardProps {
  item: CartItem;
  onRemove: (id: number) => void;
  onUpdateQuantity: (id: number, quantity: number) => void;
}

export default function CartItemCard({
  item,
  onRemove,
  onUpdateQuantity,
}: CartItemCardProps) {
  const product = item.product;
  const quantity = item.quantity ?? 1;
  const lineTotal = (product?.price || 0) * quantity;
  const originalPrice =
    product?.originalPrice ??
    (product as { original_price?: number } | undefined)?.original_price;
  const rating = product?.rating ? Number(product.rating) : 0;

  return (
    <div className="group flex gap-3 rounded-xl border border-gray-100 bg-white p-3 transition-all duration-300 hover:shadow-md sm:gap-4 sm:p-4">
      {/* Image — ProductCard style, compact */}
      <div className="relative h-[88px] w-[66px] flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 sm:h-[100px] sm:w-[75px]">
        {product?.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="75px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] text-gray-400">
            No image
          </div>
        )}
        {product?.discount ? (
          <span className="absolute left-1.5 top-1.5 rounded-sm bg-red-600 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white">
            -{product.discount}%
          </span>
        ) : null}
      </div>

      {/* Content — matches ProductCard typography */}
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {product?.rating != null && (
              <div className="mb-0.5 flex items-center gap-1">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-2.5 w-2.5 fill-current ${
                        i < Math.floor(rating) ? "text-yellow-400" : "text-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[9px] text-gray-400">({product.reviews ?? 0})</span>
              </div>
            )}
            <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-orange-600">
              {product?.category}
            </p>
            <h3 className="line-clamp-2 text-sm font-bold text-gray-900 transition-colors group-hover:text-orange-600">
              {product?.name}
            </h3>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm font-black text-gray-900">₹{product?.price}</span>
              {originalPrice != null && (
                <span className="text-[10px] text-gray-400 line-through">
                  ₹{originalPrice}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="flex-shrink-0 rounded-full p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
            aria-label="Remove item"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5 rounded-full border border-gray-100 bg-gray-50 p-0.5">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, quantity - 1)}
              disabled={quantity <= 1}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-white hover:text-orange-600 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-500"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-[24px] text-center text-xs font-black text-gray-900">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, quantity + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-white hover:text-orange-600"
              aria-label="Increase quantity"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <span className="text-sm font-black text-gray-900">₹{lineTotal}</span>
        </div>
      </div>
    </div>
  );
}
