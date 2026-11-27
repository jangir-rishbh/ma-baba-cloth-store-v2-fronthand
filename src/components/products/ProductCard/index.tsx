'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Star } from 'lucide-react';
import { Product } from '@/types/product';
import { getDefaultCardVariant, resolveVariantImage } from '@/lib/variations';
import { addToWishlist, removeFromWishlist } from '@/lib/api';
import { getStoredUser, notifyWishlistChange } from '@/lib/auth';
import { useToast } from '@/components/ui/ToastProvider';
import { useRouter } from 'next/navigation';
import { useWishlist } from '@/components/providers/WishlistProvider';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

const ProductCard = ({ product, priority = false }: ProductCardProps) => {
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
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

  const CATEGORY_MAP: Record<number, string> = {
    1: "Men",
    2: "Women",
    3: "Kids",
    4: "Footwear",
    5: "Accessories",
  };

  return (
    <div className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-500 flex flex-col h-full">
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        <Link href={`/product/${product.id}`} className="absolute inset-0 z-0">
          {cardImage && !imageError ? (
            <Image
              src={cardImage}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
              loading={priority ? undefined : "lazy"}
              onError={() => setImageError(true)}
              className="object-cover group-hover:scale-110 transition-transform duration-700"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-100 text-6xl font-bold text-violet-400 group-hover:scale-110 transition-transform duration-700">
              {product.name.charAt(0)}
            </div>
          )}
        </Link>

        <div className="absolute top-3 left-3 flex flex-col gap-2 pointer-events-none">
          {product.isNew && (
            <span className="bg-black text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded-sm">
              New
            </span>
          )}
        </div>

        <button
          onClick={handleWishlistToggle}
          disabled={wishlistLoading}
          aria-label={alreadyInWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-300 shadow-sm z-10 ${
            alreadyInWishlist
              ? 'bg-red-500 text-white opacity-100'
              : 'bg-white/80 backdrop-blur-sm text-gray-900 opacity-0 group-hover:opacity-100 hover:bg-white hover:text-red-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${alreadyInWishlist ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex items-center gap-1 mb-1">
          <div className="flex text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-3 h-3 fill-current ${i < Math.floor(Number(product.rating)) ? 'text-yellow-400' : 'text-gray-200'}`}
              />
            ))}
          </div>
        </div>

        <p className="text-[11px] text-orange-600 font-bold uppercase tracking-widest mb-1">
          {product.categoryName || product.category?.name || (product.categoryId ? (CATEGORY_MAP[product.categoryId] || 'Collection') : 'Collection')}
        </p>

        <Link href={`/product/${product.id}`}>
          <h3 className="text-sm font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-orange-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center gap-2">
          <span className="text-base font-black text-gray-900">₹{cardPrice}</span>
          {(product.originalPrice ?? product.mrp) != null &&
            (product.originalPrice ?? product.mrp)! > cardPrice && (
              <span className="text-xs text-gray-400 line-through">
                ₹{product.originalPrice ?? product.mrp}
              </span>
            )}
        </div>

        {product.stock > 0 ? (
          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            In Stock
          </span>
        ) : (
          <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-rose-600">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            Out of Stock
          </span>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
