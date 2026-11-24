'use client';

import React from 'react';
import {
  Star,
  ShoppingBag,
  Zap,
  Share2,
  Minus,
  Plus,
  ShieldCheck,
  RotateCcw,
  Truck,
} from 'lucide-react';
import type { Product } from '@/types/product';
import type { VariantSize } from '@/types/productVariant';
import ProductColorSwatches from '@/components/products/ProductColorSwatches';

const CATEGORY_MAP: Record<number, string> = {
  1: 'Men',
  2: 'Women',
  3: 'Kids',
  4: 'Footwear',
  5: 'Accessories',
};

type ProductBuyBoxProps = {
  product: Product;
  currentPrice: number | null;
  currentMrp?: number | null;
  isVariableProduct: boolean;
  colorKey: string | null;
  colorOptions: string[];
  selectedColor: string;
  onSelectColor: (color: string) => void;
  usesEmbeddedSizes: boolean;
  variantSizes: VariantSize[];
  sizeKey: string | null;
  sizeOptions: string[];
  selectedSize: string;
  onSelectSize: (size: string) => void;
  outOfStock: boolean;
  quantity: number;
  onQuantityChange: (type: 'inc' | 'dec') => void;
  alreadyInCart: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onShare: () => void;
};

function formatInr(value: number) {
  return value.toLocaleString('en-IN');
}

export default function ProductBuyBox({
  product,
  currentPrice,
  currentMrp,
  isVariableProduct,
  colorKey,
  colorOptions,
  selectedColor,
  onSelectColor,
  usesEmbeddedSizes,
  variantSizes,
  sizeKey,
  sizeOptions,
  selectedSize,
  onSelectSize,
  outOfStock,
  quantity,
  onQuantityChange,
  alreadyInCart,
  onAddToCart,
  onBuyNow,
  onShare,
}: ProductBuyBoxProps) {
  const price = currentPrice ?? 0;
  const mrp = currentMrp && currentMrp > 0 ? currentMrp : (product.mrp ?? product.originalPrice ?? null);
  const showMrp = mrp != null && mrp > price;
  const discountPct =
    product.discount && product.discount > 0
      ? Math.round(product.discount)
      : showMrp && mrp
        ? Math.round(((mrp - price) / mrp) * 100)
        : 0;

  const categoryLabel =
    product.categoryName ||
    product.category?.name ||
    product.rootCategoryName ||
    (product.categoryId && CATEGORY_MAP[product.categoryId]) ||
    'Men';

  return (
    <div className="flex flex-col">
      <div className="border-b border-gray-200 pb-6">
        <div className="flex justify-between items-start gap-3">
          <div className="min-w-0">
            {product.brand && (
              <p className="text-sm font-bold uppercase tracking-wider text-pink-600 mb-1">
                {product.brand}
              </p>
            )}
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 leading-snug">
              {product.name}
            </h1>
            <p className="text-sm sm:text-base text-gray-500 font-medium mb-3">
              {categoryLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onShare}
            aria-label="Share product"
            className="shrink-0 p-2 text-gray-400 hover:text-black transition-colors rounded-full hover:bg-gray-50"
          >
            <Share2 size={22} />
          </button>
        </div>

        <div className="flex items-center gap-3 mb-5">
          <div className="flex items-center bg-green-600 text-white px-2 py-0.5 rounded text-sm font-bold gap-1">
            <span>{Number(product.rating).toFixed(1)}</span>
            <Star size={12} className="fill-white text-white" />
          </div>
        </div>

        {/* Price block */}
        <div className="mb-5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span
              key={price}
              className="text-3xl font-black text-gray-900 tracking-tight"
            >
              ₹{formatInr(price)}
            </span>
            {showMrp && (
              <span className="text-lg text-gray-400 line-through font-medium">
                ₹{formatInr(mrp!)}
              </span>
            )}
            {discountPct > 0 && (
              <span className="text-base font-bold text-green-600">
                {discountPct}% off
              </span>
            )}
          </div>
          <p className="text-green-700 text-sm font-semibold mt-1">
            inclusive of all taxes
          </p>
          {isVariableProduct && (
            <p
              className={`text-sm font-semibold mt-2 ${
                outOfStock ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {outOfStock
                ? 'Out of stock for this combination'
                : selectedSize || !usesEmbeddedSizes
                  ? 'In Stock'
                  : 'Select a size'}
            </p>
          )}
        </div>

        {/* Color */}
        {isVariableProduct && colorOptions.length > 0 && colorKey && (
          <div className="mb-5">
            <h3 className="text-sm font-bold text-gray-900 mb-3">
              Selected Color: <span className="font-semibold text-gray-700 capitalize">{selectedColor || colorOptions[0]}</span>
            </h3>
            <ProductColorSwatches
              colors={colorOptions}
              selectedColor={selectedColor}
              colorKey={colorKey}
              variants={product.variants || []}
              fallbackImage={product.image}
              onSelectColor={onSelectColor}
            />
          </div>
        )}

        {/* Size — embedded */}
        {isVariableProduct && usesEmbeddedSizes && variantSizes.length > 0 && (
          <div className="mb-5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-3">
              Select Size
              {selectedSize ? (
                <span className="normal-case tracking-normal font-semibold text-gray-500 ml-2">
                  : {selectedSize}
                </span>
              ) : null}
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {variantSizes.map((vs, idx) => {
                const isOutOfStock = vs.stock <= 0;
                return (
                  <button
                    key={vs.id ? `variant-size-${vs.id}` : `variant-size-${vs.size}-${idx}`}
                    type="button"
                    onClick={() => !isOutOfStock && onSelectSize(vs.size)}
                    disabled={isOutOfStock}
                    className={`flex items-center justify-center min-w-[52px] h-11 px-3.5 rounded-md border font-bold text-sm transition-all ${
                      selectedSize === vs.size
                        ? 'border-pink-600 text-pink-600 bg-pink-50'
                        : isOutOfStock
                          ? 'border-gray-100 text-gray-300 cursor-not-allowed line-through'
                          : 'border-gray-300 text-gray-900 hover:border-black'
                    }`}
                  >
                    {vs.size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Size — legacy attribute */}
        {isVariableProduct &&
          product.variants &&
          !usesEmbeddedSizes &&
          sizeOptions.length > 0 && (
            <div className="mb-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-3">
                Select {sizeKey || 'Size'}
                {selectedSize ? (
                  <span className="normal-case tracking-normal font-semibold text-gray-500 ml-2">
                    : {selectedSize}
                  </span>
                ) : null}
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {sizeOptions.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onSelectSize(size)}
                    className={`flex items-center justify-center min-w-[52px] h-11 px-3.5 rounded-md border font-bold text-sm transition-all ${
                      selectedSize === size
                        ? 'border-pink-600 text-pink-600 bg-pink-50'
                        : 'border-gray-300 text-gray-900 hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}
      </div>

      {/* Quantity */}
      <div className="py-5 border-b border-gray-200">
        <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-3">
          Quantity
        </h3>
        <div className="flex items-center space-x-3 w-fit border border-gray-300 rounded-md px-1 py-0.5">
          <button
            type="button"
            onClick={() => onQuantityChange('dec')}
            className="p-2 hover:bg-gray-100 rounded transition-colors text-gray-900"
            aria-label="Decrease quantity"
          >
            <Minus size={18} strokeWidth={2.5} />
          </button>
          <span className="w-8 text-center font-bold text-lg text-gray-900">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => onQuantityChange('inc')}
            className="p-2 hover:bg-gray-100 rounded transition-colors text-gray-900"
            aria-label="Increase quantity"
          >
            <Plus size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* CTAs — desktop / tablet */}
      <div className="hidden sm:grid py-6 grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onAddToCart}
          className={`flex items-center justify-center space-x-2 h-14 rounded-lg font-bold text-base transition-colors shadow-md ${
            alreadyInCart
              ? 'bg-orange-600 hover:bg-orange-700 text-white'
              : 'bg-pink-600 text-white hover:bg-pink-700 shadow-pink-100'
          }`}
        >
          <ShoppingBag size={20} />
          <span>{alreadyInCart ? 'GO TO CART' : 'ADD TO BAG'}</span>
        </button>
        <button
          type="button"
          onClick={onBuyNow}
          className="flex items-center justify-center space-x-2 border-2 border-gray-900 bg-white text-gray-900 h-14 rounded-lg font-bold text-base hover:bg-gray-50 transition-colors"
        >
          <Zap size={20} className="fill-current" />
          <span>BUY NOW</span>
        </button>
      </div>

      {/* Service badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-y border-gray-200">
        {product.policies?.serviceBadges && product.policies.serviceBadges.length > 0
          ? product.policies.serviceBadges.map((badge) => {
              const isReturn =
                badge.toLowerCase().includes('return') ||
                badge.toLowerCase().includes('exchange');
              const isOriginal = badge.toLowerCase().includes('original');
              const Icon = isReturn ? RotateCcw : isOriginal ? ShieldCheck : Truck;
              return (
                <div key={badge} className="flex items-center space-x-3 text-gray-600">
                  <Icon size={22} strokeWidth={1.5} className="shrink-0" />
                  <span className="text-xs font-medium leading-tight">{badge}</span>
                </div>
              );
            })
          : (
            <>
              <div className="flex items-center space-x-3 text-gray-600">
                <Truck size={22} strokeWidth={1.5} className="shrink-0" />
                <span className="text-xs font-medium leading-tight">
                  Fast Delivery Available
                </span>
              </div>
              <div className="flex items-center space-x-3 text-gray-600">
                <RotateCcw size={22} strokeWidth={1.5} className="shrink-0" />
                <span className="text-xs font-medium leading-tight">
                  {product.policies?.returnPolicy || '7 Days Return & Exchange'}
                </span>
              </div>
              <div className="flex items-center space-x-3 text-gray-600">
                <ShieldCheck size={22} strokeWidth={1.5} className="shrink-0" />
                <span className="text-xs font-medium leading-tight">
                  100% Original Products
                </span>
              </div>
            </>
          )}
      </div>

      {product.descriptionDetails?.shortDescription && (
        <div className="py-4">
          <p className="text-gray-600 leading-relaxed text-sm">
            {product.descriptionDetails.shortDescription}
          </p>
        </div>
      )}
    </div>
  );
}
