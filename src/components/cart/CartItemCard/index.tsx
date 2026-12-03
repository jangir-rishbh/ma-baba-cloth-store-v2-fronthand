"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { CartItem } from "@/lib/api";
import { getProductUrl } from "@/lib/productUrl";

interface CartItemCardProps {
  item: CartItem;
  index?: number;
  onRemove: (id: number) => void;
  onUpdateQuantity: (id: number, quantity: number) => void;
}

function formatInr(val: number) {
  return Number(val || 0).toLocaleString("en-IN");
}

export default function CartItemCard({
  item,
  index = 0,
  onRemove,
  onUpdateQuantity,
}: CartItemCardProps) {
  const variant = item.variant;
  const product = item.product;
  const quantity = item.quantity ?? 1;

  // Prices
  const price = Number(variant?.price ?? product?.price ?? 0);
  const mrp = Number(variant?.mrp || product?.mrp || 0);
  const lineTotal = price * quantity;
  const hasDiscount = mrp > price;
  const discountPct = hasDiscount ? Math.round(((mrp - price) / mrp) * 100) : 0;

  // Image: variant image or product image or specific item image
  const image =
    (item as any)?.image ||
    (item as any)?.product_data?.image ||
    variant?.image ||
    product?.image;

  // Stock status: check item.stock (size & color specific), then variant.stock, then product.stock
  const stock =
    (item as any)?.stock !== undefined
      ? Number((item as any).stock)
      : (variant as any)?.stock !== undefined
      ? Number((variant as any).stock)
      : Number(product?.stock ?? 10);

  const isOutOfStock =
    (item as any)?.is_out_of_stock === true ||
    (variant as any)?.is_out_of_stock === true ||
    stock <= 0;

  const lowThresh = Number(
    (item as any)?.lowStockThreshold ??
      (variant as any)?.lowStockThreshold ??
      (product as any)?.lowStockThreshold ??
      (product as any)?.inventory?.lowStockThreshold ??
      5
  );
  const isLowStock = !isOutOfStock && stock > 0 && stock <= lowThresh;

  // Selected attributes (Color & Size)
  const color =
    (item as any)?.color ||
    (item as any)?.selected_color ||
    (item as any)?.selectedColor ||
    (variant as any)?.selectedColor ||
    (product as any)?.selectedColor ||
    (variant as any)?.color ||
    (variant?.attributes as any)?.Colour ||
    (variant?.attributes as any)?.Color ||
    (variant?.attributes as any)?.colour ||
    (variant?.attributes as any)?.color;

  const size =
    (item as any)?.size ||
    (item as any)?.selected_size ||
    (item as any)?.selectedSize ||
    (variant as any)?.selectedSize ||
    (product as any)?.selectedSize ||
    (variant as any)?.size ||
    (variant?.attributes as any)?.Size ||
    (variant?.attributes as any)?.size;

  const productUrl = getProductUrl(product || (item as any)?.product_data || { id: item.product_id });

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -16, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md mb-4"
    >
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        {/* Left Section: Image + Info */}
        <div className="flex items-start gap-4 min-w-0 flex-1">
          {/* Selected Product Photo */}
          <Link
            href={productUrl}
            className="relative h-[125px] w-[95px] shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50 block"
          >
            {image ? (
              <Image
                src={image}
                alt={product?.name || "Product"}
                fill
                className="object-cover transition-transform duration-300 hover:scale-105"
                sizes="95px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs font-medium text-gray-400">
                No image
              </div>
            )}
          </Link>

          {/* Details Block */}
          <div className="min-w-0 flex-1">
            {/* Product Title */}
            <Link
              href={productUrl}
              className="line-clamp-2 text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors"
            >
              {product?.name || "Product"}
            </Link>

            {/* Stock status (NO barcode) */}
            <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
              {isOutOfStock ? (
                <span className="text-rose-600">Out of Stock</span>
              ) : isLowStock ? (
                <span className="text-amber-600">Only {stock} left in stock</span>
              ) : (
                <span className="text-emerald-600">In Stock</span>
              )}
            </div>

            {/* Color & Size */}
            <div className="mt-1 space-y-0.5 text-xs text-gray-500">
              {Boolean(color) && (
                <p>
                  Color: <span className="font-medium text-gray-800">{color}</span>
                </p>
              )}
              {Boolean(size) && (
                <p>
                  Size: <span className="font-medium text-gray-800">{size}</span>
                </p>
              )}
            </div>

            {/* Quantity Selector: Qty: [ - ] 1 [ + ] */}
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-xs font-medium text-gray-600">Qty:</span>
              <div className="inline-flex items-center rounded border border-gray-300 bg-white">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(item.id, Math.max(1, quantity - 1))}
                  disabled={isOutOfStock || quantity <= 1}
                  className="px-2 py-0.5 text-xs font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-6 text-center text-xs font-bold text-gray-900 border-x border-gray-200 py-0.5">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(item.id, quantity + 1)}
                  disabled={isOutOfStock || (stock > 0 && quantity >= stock)}
                  className="px-2 py-0.5 text-xs font-bold text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            {/* Green Discount Applied Text */}
            {discountPct > 0 && (
              <p className="mt-2 text-xs font-bold text-emerald-600">
                Offers Applied: {discountPct}% off
              </p>
            )}

            {/* Remove Button Only (No Wishlist) */}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
              >
                REMOVE
              </button>
            </div>
          </div>
        </div>

        {/* Right Section: EACH ITEM & TOTAL Pricing Columns */}
        <div className="flex items-start gap-6 sm:gap-10 shrink-0 self-end sm:self-start border-t sm:border-t-0 pt-2 sm:pt-0 w-full sm:w-auto justify-between sm:justify-end">
          {/* EACH ITEM Column */}
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              EACH ITEM
            </p>
            <div className="mt-1 flex items-baseline gap-1.5 sm:justify-end">
              {hasDiscount && (
                <span className="text-xs text-gray-400 line-through">
                  ₹{formatInr(mrp)}
                </span>
              )}
              <span className="text-sm font-bold text-gray-900">
                ₹{formatInr(price)}
              </span>
            </div>
          </div>

          {/* TOTAL Column */}
          <div className="text-right min-w-[70px]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              TOTAL
            </p>
            <p className="mt-1 text-sm font-extrabold text-gray-900">
              ₹{formatInr(lineTotal)}
            </p>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
