'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Star, Truck } from 'lucide-react';
import { Product } from '@/types/product';
import { fetchPublicDeliveryConfig, type PublicDeliveryConfig } from '@/lib/delivery';
import { getDefaultCardVariant, resolveVariantImage } from '@/lib/variations';
import { getStoredUser } from '@/lib/auth';
import { useToast } from '@/components/ui/ToastProvider';
import { useRouter } from 'next/navigation';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { getProductUrl } from '@/lib/productUrl';
import { getOptimizedImageUrl } from '@/lib/cloudinary';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

const COLOUR_HEX_MAP: Record<string, string> = {
  black: "#111827",
  white: "#ffffff",
  blue: "#2563eb",
  "navy blue": "#1e3a8a",
  navy: "#1e3a8a",
  grey: "#6b7280",
  gray: "#6b7280",
  red: "#dc2626",
  maroon: "#800000",
  green: "#16a34a",
  "olive green": "#556b2f",
  olive: "#556b2f",
  yellow: "#eab308",
  pink: "#ec4899",
  "sky blue": "#38bdf8",
  lavender: "#a855f7",
  beige: "#d4b996",
  cream: "#fef3c7",
  burgundy: "#800020",
  charcoal: "#374151",
};

function getHexForColour(name: string): string {
  const lower = (name || "").toLowerCase().trim();
  return COLOUR_HEX_MAP[lower] || lower;
}

const CATEGORY_MAP: Record<number, string> = {
  1: "Men",
  2: "Women",
  3: "Kids",
  4: "Footwear",
  5: "Accessories",
};

const ProductCard = ({ product, priority = false }: ProductCardProps) => {
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const defaultVariant =
    product.isVariableProduct && product.variants?.length
      ? getDefaultCardVariant(product.variants)
      : null;
  const cardImage = resolveVariantImage(defaultVariant, product.image || "");
  const cardPrice = defaultVariant?.price ?? product.price ?? 0;

  const cardColor = (defaultVariant as any)?.color || product.color || product.colorFamily || "";
  const alreadyInWishlist = isInWishlist(product.id, cardColor || undefined);

  // Available colours for colourway swatch dots
  const availableColours = useMemo(() => {
    const set = new Set<string>();
    if (product.variants && product.variants.length > 0) {
      for (const v of product.variants) {
        const c = (v as any).color || (v as any).colour;
        if (c && typeof c === 'string' && c.trim()) set.add(c.trim());
      }
    }
    if (set.size === 0 && product.color) set.add(product.color.trim());
    if (set.size === 0 && product.colorFamily) set.add(product.colorFamily.trim());
    return Array.from(set);
  }, [product]);

  // Smart dynamic badge metrics
  const rawMrpVal =
    defaultVariant?.mrp && Number(defaultVariant.mrp) > 0
      ? Number(defaultVariant.mrp)
      : (product.originalPrice ?? product.mrp);
  const mrp = rawMrpVal != null ? Number(rawMrpVal) : null;
  const discountPercent = mrp && mrp > cardPrice ? Math.round(((mrp - cardPrice) / mrp) * 100) : 0;
  const stockNum = Number(product.stock ?? 0);
  const lowThresh = Number(product.lowStockThreshold ?? product.inventory?.lowStockThreshold ?? 5);
  const isOutOfStock = stockNum <= 0;
  const isLowStock = !isOutOfStock && stockNum > 0 && stockNum <= lowThresh;
  const isBestSeller = Number(product.rating) >= 4.5;

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    const user = getStoredUser();
    if (!user) {
      showToast('Pehle login karein / Please login to add items to wishlist', 'error');
      const redirectUrl = typeof window !== 'undefined' ? window.location.pathname : '';
      router.push(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
      return;
    }

    setWishlistLoading(true);
    try {
      const added = await toggleWishlist(
        product.id,
        {
          name: product.name,
          price: cardPrice,
          image: cardImage,
          rating: Number(product.rating),
          color: cardColor || undefined,
          variant_id: defaultVariant?.id,
        },
        cardColor || undefined,
        defaultVariant?.id
      );
      showToast(added ? 'Added to wishlist' : 'Removed from wishlist', 'success');
    } catch (error) {
      console.error('Wishlist error:', error);
      showToast('Action failed', 'error');
    } finally {
      setWishlistLoading(false);
    }
  };

  const categoryLabel =
    product.categoryName ||
    product.category?.name ||
    (product.categoryId ? (CATEGORY_MAP[product.categoryId] || 'Collection') : 'Collection');

  const productUrl = getProductUrl(product);

  const handleMouseEnter = () => {
    if (typeof window === 'undefined') return;
    if (cardImage) {
      const img = new window.Image();
      img.src = cardImage;
    }
    if (product.variants && product.variants.length > 0) {
      product.variants.slice(0, 3).forEach((v) => {
        const vImg = v.images?.[0] || v.image;
        if (vImg) {
          const img = new window.Image();
          img.src = vImg;
        }
      });
    }
  };

  const [deliveryConfig, setDeliveryConfig] = useState<PublicDeliveryConfig | null>(null);

  useEffect(() => {
    let alive = true;
    fetchPublicDeliveryConfig().then((cfg) => {
      if (alive && cfg) setDeliveryConfig(cfg);
    });
    return () => {
      alive = false;
    };
  }, []);

  const isProductFreeShip = Boolean(
    product.isFreeDelivery ||
    product.shipping?.isFreeDelivery ||
    (product.shipping?.shippingClass || product.shippingClass || '').toLowerCase() === 'free shipping'
  );
  const showFreeDeliveryBadge = deliveryConfig
    ? (deliveryConfig.baseShippingFee === 0 ||
       deliveryConfig.freeDeliveryMinQty === 1 ||
       (deliveryConfig.freeDeliveryMinOrder > 0 && cardPrice >= deliveryConfig.freeDeliveryMinOrder) ||
       (Boolean(deliveryConfig.respectProductFreeShipping) && isProductFreeShip))
    : false;

  return (
    <div
      onMouseEnter={handleMouseEnter}
      className="group bg-white rounded-2xl overflow-hidden border border-gray-100/80 hover:border-gray-200 transition-[border-color,box-shadow] duration-200 flex flex-col h-full transform-gpu"
    >
      {/* 3:4 Fashion Image Box */}
      <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
        <Link href={productUrl} prefetch={true} className="absolute inset-0 z-0">
          {cardImage && !imageError ? (
            <>
              {/* Lightweight Instant Placeholder */}
              {!imageLoaded && (
                <div className="absolute inset-0 bg-stone-100" />
              )}
              <Image
                src={useFallback ? cardImage : getOptimizedImageUrl(cardImage, "card")}
                alt={product.name}
                fill
                unoptimized={true}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 400px"
                priority={priority}
                loading={priority ? undefined : "lazy"}
                decoding="async"
                onLoad={() => setImageLoaded(true)}
                onError={() => {
                  if (!useFallback && cardImage) {
                    setUseFallback(true);
                  } else {
                    setImageError(true);
                  }
                }}
                className={`object-cover sm:group-hover:scale-105 transition-transform duration-300 ease-out ${
                  imageLoaded ? "opacity-100" : "opacity-0"
                }`}
              />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-stone-100 text-stone-300">
              <span className="text-sm font-semibold tracking-wider uppercase text-stone-400">Ma Baba Store</span>
            </div>
          )}
        </Link>

        {/* Dynamic Priority Smart Badges (Optimized GPU Rendering) */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {isOutOfStock ? (
            <span className="bg-gray-900/90 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider shadow-xs">
              Sold Out
            </span>
          ) : discountPercent >= 15 ? (
            <span className="bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider shadow-xs">
              {discountPercent}% OFF
            </span>
          ) : isBestSeller ? (
            <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow-xs flex items-center gap-1">
              <Star className="w-2.5 h-2.5 fill-current" />
              Best Seller
            </span>
          ) : isLowStock ? (
            <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow-xs">
              Only {stockNum} Left
            </span>
          ) : product.isNew ? (
            <span className="bg-gray-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow-xs">
              New Arrival
            </span>
          ) : null}
        </div>

        {/* Wishlist Button (Optimized floating button without GPU blur lag) */}
        <button
          onClick={handleWishlistToggle}
          disabled={wishlistLoading}
          aria-label={alreadyInWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-2.5 right-2.5 p-2 rounded-full transition-transform duration-200 shadow-xs z-10 ${
            alreadyInWishlist
              ? 'bg-rose-500 text-white opacity-100 scale-100'
              : 'bg-white/95 text-gray-700 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-white hover:text-rose-500 hover:scale-105'
          }`}
        >
          <Heart className={`w-4 h-4 ${alreadyInWishlist ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Details Body */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-grow">
        {/* Colourways Swatches Preview */}
        {availableColours.length > 1 && (
          <div className="flex items-center gap-1.5 mb-1.5">
            {availableColours.slice(0, 4).map((col, idx) => (
              <span
                key={idx}
                title={col}
                className="h-2 w-2 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: getHexForColour(col) }}
              />
            ))}
            {availableColours.length > 4 && (
              <span className="text-[10px] font-bold text-gray-400">
                +{availableColours.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Category Subtitle */}
        <p className="text-[10px] sm:text-[11px] text-orange-600 font-extrabold uppercase tracking-wider mb-1 truncate">
          {categoryLabel}
        </p>

        {/* Title */}
        <Link href={productUrl} prefetch={true}>
          <h3 className="text-xs sm:text-sm font-bold text-gray-900 mb-1.5 line-clamp-1 group-hover:text-orange-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Pricing Row */}
        <div className="mt-auto pt-1 flex items-baseline gap-2">
          <span className="text-sm sm:text-base font-black text-gray-900">
            ₹{cardPrice.toLocaleString('en-IN')}
          </span>
          {mrp && mrp > cardPrice && (
            <>
              <span className="text-xs text-gray-400 line-through">
                ₹{mrp.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-bold text-emerald-600">
                ({discountPercent}% off)
              </span>
            </>
          )}
        </div>
        {showFreeDeliveryBadge && (
          <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-emerald-700">
            <Truck size={11} className="shrink-0" />
            <span>Free Delivery</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(ProductCard);
