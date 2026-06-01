'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Product } from '@/types/product';
import { getDefaultCardVariant, resolveVariantImage } from '@/lib/variations';
import { addToCart, addToWishlist, removeFromWishlist } from '@/lib/api';
import { getStoredUser, notifyCartChange, notifyWishlistChange } from '@/lib/auth';
import { useToast } from '@/components/ui/ToastProvider';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/providers/CartProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const [loading, setLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();
  const { isInCart, refreshCart } = useCart();
  const { isInWishlist, wishlistItems, refreshWishlist } = useWishlist();

  const defaultVariant =
    product.isVariableProduct && product.variants?.length
      ? getDefaultCardVariant(product.variants)
      : null;
  const cardImage = resolveVariantImage(defaultVariant, product.image || "");
  const cardPrice = defaultVariant?.price ?? product.price ?? 0;

  const variantId = defaultVariant?.id || (product.variants?.[0]?.id);
  const alreadyInCart = variantId ? isInCart(variantId) : false;
  const alreadyInWishlist = isInWishlist(product.id);

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const user = getStoredUser();
    if (!user) {
      showToast('Please login to use wishlist', 'error');
      router.push('/login');
      return;
    }

    setWishlistLoading(true);
    try {
      if (alreadyInWishlist) {
        const item = wishlistItems.find(i => i.product_id === product.id);
        if (item) {
          await removeFromWishlist(item.id);
          notifyWishlistChange();
          await refreshWishlist();
          showToast('Removed from wishlist', 'success');
        }
      } else {
        await addToWishlist(user.id, product.id, {
          name: product.name,
          price: cardPrice,
          image: cardImage,
          rating: Number(product.rating),
        });
        notifyWishlistChange();
        await refreshWishlist();
        showToast('Added to wishlist', 'success');
      }
    } catch (error) {
      console.error('Wishlist error:', error);
      showToast('Action failed', 'error');
    } finally {
      setWishlistLoading(false);
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const user = getStoredUser();
    if (!user) {
      alert('Please login to add products to cart');
      router.push('/login');
      return;
    }

    if (alreadyInCart) {
      router.push('/cart');
      return;
    }

    setLoading(true);
    try {
      const variantId = defaultVariant?.id || (product.variants?.[0]?.id);
      if (!variantId) {
        throw new Error('No variant found');
      }
      const res = await addToCart(user.id, 1, variantId, {
        name: product.name,
        price: cardPrice,
        image: cardImage,
        rating: Number(product.rating),
        isNew: product.isNew,
      });
      if (res.success) {
        notifyCartChange();
        await refreshCart();
        showToast('Item add successfully', 'success');
      } else {
        showToast(res.message || 'Failed to add item to cart', 'error');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      showToast('Something went wrong. Please try again.', 'error');
    } finally {
      setLoading(false);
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
          {cardImage ? (
            <Image
              src={cardImage}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              priority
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
          className={`absolute top-3 right-3 p-2 rounded-full transition-all duration-300 shadow-sm z-10 ${
            alreadyInWishlist
              ? 'bg-red-500 text-white opacity-100'
              : 'bg-white/80 backdrop-blur-sm text-gray-900 opacity-0 group-hover:opacity-100 hover:bg-white hover:text-red-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${alreadyInWishlist ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 z-10">
          <button
            onClick={handleAddToCart}
            disabled={loading}
            className={`w-full ${alreadyInCart ? 'bg-orange-600 hover:bg-orange-700' : 'bg-black hover:bg-gray-900'} text-white py-2.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-lg disabled:opacity-50`}
          >
            <ShoppingCart className="w-4 h-4" />
            {loading ? 'Adding...' : alreadyInCart ? 'Go to Cart' : 'Add to Cart'}
          </button>
        </div>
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
          {product.categoryId ? CATEGORY_MAP[product.categoryId] : 'Uncategorized'}
        </p>

        <Link href={`/product/${product.id}`}>
          <h3 className="text-sm font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-orange-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center gap-2">
          <span className="text-base font-black text-gray-900">₹{cardPrice}</span>
          {product.originalPrice && product.originalPrice > cardPrice && (
            <span className="text-xs text-gray-400 line-through">₹{product.originalPrice}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
