'use client';

import React, { useState, useMemo } from 'react';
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
  Flame,
  Ruler,
  Banknote,
  BadgeCheck,
  Award,
} from 'lucide-react';
import type { Product } from '@/types/product';
import type { VariantSize } from '@/types/productVariant';
import ProductColorSwatches from '@/components/products/ProductColorSwatches';
import SizeChartModal from '../SizeChartModal';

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
  displayStock?: number;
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
  displayStock,
}: ProductBuyBoxProps) {
  // Feature Flag: Size Chart disabled per user request
  const SHOW_SIZE_CHART = false;
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [isShortDescExpanded, setIsShortDescExpanded] = useState(false);

  // Size-specific stock calculation
  const selectedSizeObj = useMemo(() => {
    if (!selectedSize || !variantSizes?.length) return null;
    return variantSizes.find((s) => s.size === selectedSize);
  }, [selectedSize, variantSizes]);

  const currentSizeStock = selectedSizeObj ? selectedSizeObj.stock : (displayStock ?? (outOfStock ? 0 : 10));
  const allEmbeddedOos = Boolean(usesEmbeddedSizes && variantSizes.length > 0 && variantSizes.every((s) => s.stock <= 0));
  const isSelectedOutOfStock = usesEmbeddedSizes
    ? (selectedSize ? currentSizeStock <= 0 : allEmbeddedOos)
    : (outOfStock || currentSizeStock <= 0);
  const invObj = product.inventory as (typeof product.inventory & { low_stock_threshold?: number }) | undefined;
  const lowStockThreshold =
    Number(product.lowStockThreshold ?? invObj?.lowStockThreshold ?? invObj?.low_stock_threshold ?? 5);
  const isLowStock = Boolean(
    !isSelectedOutOfStock &&
    currentSizeStock > 0 &&
    currentSizeStock <= lowStockThreshold &&
    (!usesEmbeddedSizes || selectedSize)
  );

  const price = currentPrice ?? 0;
  const mrp = currentMrp && currentMrp > 0 ? currentMrp : (product.mrp ?? product.originalPrice ?? null);
  const showMrp = mrp != null && mrp > price;
  const discountPct =
    showMrp && mrp
      ? Math.round(((mrp - price) / mrp) * 100)
      : product.discount && product.discount > 0
        ? Math.round(product.discount)
        : 0;

  const categoryLabel =
    product.categoryName ||
    product.category?.name ||
    product.rootCategoryName ||
    (product.categoryId && CATEGORY_MAP[product.categoryId]) ||
    'Men';

  const rawShortDesc = (
    product.shortDescription ||
    product.descriptionDetails?.shortDescription ||
    product.descriptionDetails?.short_description ||
    ''
  ).trim();

  const SHORT_DESC_LIMIT = 75;
  const isShortDescLong = rawShortDesc.length > SHORT_DESC_LIMIT;
  const displayedShortDesc =
    isShortDescLong && !isShortDescExpanded
      ? rawShortDesc.slice(0, SHORT_DESC_LIMIT).trim() + '...'
      : rawShortDesc;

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
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-1.5 leading-snug">
              {product.name}
            </h1>
            {Boolean(rawShortDesc) && (
              <p className="text-sm text-gray-600 mb-2 leading-relaxed">
                <span>{displayedShortDesc}</span>
                {isShortDescLong && (
                  <button
                    type="button"
                    onClick={() => setIsShortDescExpanded((v) => !v)}
                    className="ml-1.5 inline-flex items-center text-xs font-bold text-pink-600 hover:text-pink-700 hover:underline cursor-pointer select-none transition-colors"
                  >
                    {isShortDescExpanded ? 'Show less' : 'Show more'}
                  </button>
                )}
              </p>
            )}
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
          <div className="mt-2.5">
            {isVariableProduct && !selectedSize && usesEmbeddedSizes && !allEmbeddedOos ? (
              <p className="text-sm font-medium text-slate-500">
                Please select a size to view availability
              </p>
            ) : isSelectedOutOfStock ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                <span>
                  {selectedSize ? `Out of stock in Size ${selectedSize}` : 'Currently Out of Stock'}
                </span>
              </div>
            ) : isLowStock ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                <Flame className="h-4 w-4 text-amber-600 fill-amber-500 shrink-0" />
                <span>
                  {selectedSize
                    ? `Only ${currentSizeStock} left in Size ${selectedSize} — order soon!`
                    : `Only ${currentSizeStock} left in stock — order soon!`}
                </span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-emerald-700 text-xs font-semibold">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>In Stock</span>
              </div>
            )}
          </div>
        </div>

        {/* Color */}
        {colorOptions.length > 0 && (
          <div className="mb-5">
            <h3 className="text-sm font-bold text-gray-900 mb-3">
              Selected Color: <span className="font-semibold text-gray-700 capitalize">{selectedColor || colorOptions[0]}</span>
            </h3>
            <ProductColorSwatches
              colors={colorOptions}
              selectedColor={selectedColor || colorOptions[0]}
              colorKey={colorKey || 'Color'}
              variants={product.variants || []}
              fallbackImage={product.image}
              onSelectColor={onSelectColor}
            />
          </div>
        )}

        {/* Size — embedded */}
        {isVariableProduct && usesEmbeddedSizes && variantSizes.length > 0 && (
          <div className="mb-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                Select Size
                {selectedSize ? (
                  <span className="normal-case tracking-normal font-semibold text-gray-500 ml-2">
                    : {selectedSize}
                  </span>
                ) : null}
              </h3>
              {SHOW_SIZE_CHART && (
                <button
                  type="button"
                  onClick={() => setIsSizeChartOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 hover:text-pink-700 hover:underline transition"
                >
                  <Ruler size={14} />
                  <span>Size Chart</span>
                </button>
              )}
            </div>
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
                          ? 'border-gray-100 text-gray-300 cursor-not-allowed line-through bg-gray-50'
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
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                  Select {sizeKey || 'Size'}
                  {selectedSize ? (
                    <span className="normal-case tracking-normal font-semibold text-gray-500 ml-2">
                      : {selectedSize}
                    </span>
                  ) : null}
                </h3>
                {SHOW_SIZE_CHART && (
                  <button
                    type="button"
                    onClick={() => setIsSizeChartOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 hover:text-pink-700 hover:underline transition"
                  >
                    <Ruler size={14} />
                    <span>Size Chart</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {sizeOptions.map((size) => {
                  const matchingLegacyVariant = (product.variants || []).find((v) => {
                    const sizeMatch =
                      !sizeKey ||
                      String(v.attributes?.[sizeKey] || '').trim().toLowerCase() === size.trim().toLowerCase();
                    const colorMatch =
                      !colorKey ||
                      !selectedColor ||
                      String(v.attributes?.[colorKey] || '').trim().toLowerCase() === selectedColor.trim().toLowerCase();
                    return sizeMatch && colorMatch;
                  });
                  const legacyOos = matchingLegacyVariant ? Number(matchingLegacyVariant.stock ?? 0) <= 0 : false;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => !legacyOos && onSelectSize(size)}
                      disabled={legacyOos}
                      className={`flex items-center justify-center min-w-[52px] h-11 px-3.5 rounded-md border font-bold text-sm transition-all ${
                        selectedSize === size
                          ? 'border-pink-600 text-pink-600 bg-pink-50'
                          : legacyOos
                            ? 'border-gray-100 text-gray-300 cursor-not-allowed line-through bg-gray-50'
                            : 'border-gray-300 text-gray-900 hover:border-black'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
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

      {/* Delivery eligibility & dispatch strip */}
      {(() => {
        const shipClass = (product.shipping?.shippingClass || product.shippingClass || '').trim();
        const isExpress = shipClass.toLowerCase() === 'express';
        const isFreeDel = Boolean(
          product.isFreeDelivery ||
          product.shipping?.isFreeDelivery ||
          shipClass.toLowerCase() === 'free shipping' ||
          (product.policies?.serviceBadges ?? []).some((b) => b.toLowerCase().includes('free delivery'))
        );
        if (!isFreeDel && !isExpress) return null;
        return (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {isFreeDel && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-700">
                <Truck size={14} className="shrink-0" />
                Free Delivery Eligible
              </span>
            )}
            {isExpress && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800">
                <Zap size={14} className="shrink-0" />
                Express 24h Dispatch
              </span>
            )}
          </div>
        );
      })()}

      {/* CTAs — desktop / tablet */}
      <div className="hidden sm:grid py-6 grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onAddToCart}
          disabled={!alreadyInCart && isSelectedOutOfStock}
          className={`flex items-center justify-center space-x-2 h-14 rounded-lg font-bold text-base transition-colors shadow-md ${
            alreadyInCart
              ? 'bg-orange-600 hover:bg-orange-700 text-white'
              : isSelectedOutOfStock
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                : 'bg-pink-600 text-white hover:bg-pink-700 shadow-pink-100'
          }`}
        >
          <ShoppingBag size={20} />
          <span>{alreadyInCart ? 'GO TO CART' : isSelectedOutOfStock ? 'OUT OF STOCK' : 'ADD TO BAG'}</span>
        </button>
        <button
          type="button"
          onClick={onBuyNow}
          disabled={isSelectedOutOfStock}
          className={`flex items-center justify-center space-x-2 border-2 h-14 rounded-lg font-bold text-base transition-colors ${
            isSelectedOutOfStock
              ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'border-gray-900 bg-white text-gray-900 hover:bg-gray-50'
          }`}
        >
          <Zap size={20} className="fill-current" />
          <span>{isSelectedOutOfStock ? 'UNAVAILABLE' : 'BUY NOW'}</span>
        </button>
      </div>

      {/* Service badges */}
      {(() => {
        const rawBadges =
          product.policies?.serviceBadges && product.policies.serviceBadges.length > 0
            ? product.policies.serviceBadges
            : [
                'Fast Delivery Available',
                product.policies?.returnPolicy || '7 Days Return & Exchange',
                '100% Original Products',
              ];
        const colsClass = rawBadges.length === 4 ? 'grid-cols-2 sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3';
        return (
          <div className={`grid ${colsClass} gap-3.5 py-5 border-y border-gray-200`}>
            {rawBadges.map((badge) => {
              const lower = badge.toLowerCase();
              const isExpress = lower.includes('express') || lower.includes('fast');
              const isFreeOrShip = lower.includes('free') || lower.includes('delivery') || lower.includes('shipping');
              const isReturn = lower.includes('return') || lower.includes('exchange');
              const isOriginal = lower.includes('original') || lower.includes('authentic');
              const isCod = lower.includes('cash') || lower.includes('cod') || lower.includes('payment');
              const isWarranty = lower.includes('warranty');
              const isQuality = lower.includes('quality') || lower.includes('checked');

              const Icon = isExpress
                ? Zap
                : isReturn
                  ? RotateCcw
                  : isCod
                    ? Banknote
                    : isWarranty
                      ? Award
                      : isQuality
                        ? BadgeCheck
                        : isOriginal
                          ? ShieldCheck
                          : isFreeOrShip
                            ? Truck
                            : BadgeCheck;

              const iconColor = isExpress
                ? 'text-amber-600'
                : isReturn
                  ? 'text-amber-600'
                  : isCod || isQuality || isFreeOrShip
                    ? 'text-emerald-600'
                    : isWarranty
                      ? 'text-indigo-600'
                      : 'text-gray-700';

              return (
                <div key={badge} className="flex items-center space-x-2.5 text-gray-700">
                  <Icon size={20} strokeWidth={1.75} className={`shrink-0 ${iconColor}`} />
                  <span className="text-xs font-medium leading-tight">{badge}</span>
                </div>
              );
            })}
          </div>
        );
      })()}



      {/* Size Chart Modal (Disabled) */}
      {SHOW_SIZE_CHART && (
        <SizeChartModal
          isOpen={isSizeChartOpen}
          onClose={() => setIsSizeChartOpen(false)}
          productName={product.name}
          categoryName={product.categoryName || categoryLabel}
          sizes={variantSizes}
          selectedSize={selectedSize}
          onSelectSize={onSelectSize}
          sizeMeasurements={product.sizeMeasurements}
        />
      )}
    </div>
  );
}
