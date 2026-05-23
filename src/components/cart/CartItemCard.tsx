"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Minus, Plus, Star, Trash2 } from "lucide-react";
import type { CartItem } from "@/lib/api";

interface CartItemCardProps {
  item: CartItem;
  index?: number;
  onRemove: (id: number) => void;
  onUpdateQuantity: (id: number, quantity: number) => void;
}

export default function CartItemCard({
  item,
  index = 0,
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
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -16, transition: { duration: 0.2 } }}
      transition={{ duration: 0.35, delay: index * 0.04, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -2 }}
      className="group relative flex gap-3.5 overflow-hidden rounded-2xl border border-gray-100/80 bg-white p-3 shadow-sm shadow-gray-100/60 transition-shadow duration-300 hover:border-gray-200 hover:shadow-md hover:shadow-gray-200/50 sm:gap-4 sm:p-3.5"
    >
      {/* Product image */}
      <div className="relative h-[100px] w-[78px] flex-shrink-0 overflow-hidden rounded-xl bg-gray-50 sm:h-[112px] sm:w-[88px]">
        {product?.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 78px, 88px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] font-medium text-gray-400">
            No image
          </div>
        )}
        {product?.discount ? (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow-sm">
            -{product.discount}%
          </span>
        ) : null}
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {product?.rating != null && (
              <div className="mb-1 flex items-center gap-1">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-2.5 w-2.5 fill-current ${
                        i < Math.floor(rating) ? "text-amber-400" : "text-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[10px] text-gray-400">
                  ({product.reviews ?? 0})
                </span>
              </div>
            )}
            {product?.category && (
              <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-orange-600">
                {product.category}
              </p>
            )}
            <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-gray-900 transition-colors duration-200 group-hover:text-orange-600 sm:text-sm">
              {product?.name}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
              <span className="text-sm font-bold text-gray-900 sm:text-[15px]">
                ₹{product?.price?.toLocaleString("en-IN")}
              </span>
              {originalPrice != null && originalPrice > (product?.price ?? 0) && (
                <span className="text-[11px] text-gray-400 line-through">
                  ₹{originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onRemove(item.id)}
            className="flex-shrink-0 rounded-lg p-2 text-gray-400 transition-all duration-200 hover:bg-rose-50 hover:text-rose-500"
            aria-label="Remove item"
          >
            <Trash2 className="h-4 w-4" />
          </motion.button>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-3">
          {/* Quantity selector */}
          <div className="inline-flex items-center overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => onUpdateQuantity(item.id, quantity - 1)}
              disabled={quantity <= 1}
              className="flex h-8 w-8 items-center justify-center text-gray-600 transition-colors duration-200 hover:bg-gray-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-gray-600 sm:h-9 sm:w-9"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
            </motion.button>
            <span className="min-w-[36px] border-x border-gray-200 bg-gray-50/80 px-2 text-center text-xs font-bold tabular-nums text-gray-900 sm:min-w-[40px] sm:text-sm">
              {quantity}
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => onUpdateQuantity(item.id, quantity + 1)}
              className="flex h-8 w-8 items-center justify-center text-gray-600 transition-colors duration-200 hover:bg-gray-50 hover:text-orange-600 sm:h-9 sm:w-9"
              aria-label="Increase quantity"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            </motion.button>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
              Total
            </p>
            <p className="text-sm font-bold text-gray-900 sm:text-base">
              ₹{lineTotal.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
