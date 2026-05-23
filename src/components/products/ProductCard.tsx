'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { Product } from '@/types/product';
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

  const alreadyInCart = isInCart(product.id);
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
          price: product.price,
          originalPrice: product.originalPrice,
          category: product.category,
          image: product.image,
          rating: Number(product.rating),
          reviews: product.reviews,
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
      const res = await addToCart(user.id, product.id, 1, {
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        category: product.category,
        image: product.image,
        rating: Number(product.rating),
        reviews: product.reviews,
        isNew: product.isNew,
        discount: product.discount,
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

  return (
    <div className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-500 flex flex-col h-full">
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        <Link href={`/product/${product.id}`} className="absolute inset-0 z-0">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            priority
            className="object-cover group-hover:scale-110 transition-transform duration-700"
          />
        </Link>
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2 pointer-events-none">
          {product.isNew && (
            <span className="bg-black text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded-sm">
              New
            </span>
          )}
          {product.discount && (
            <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-1 uppercase tracking-wider rounded-sm">
              -{product.discount}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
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

        {/* Quick Add Button */}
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

      {/* Content */}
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
          <span className="text-[10px] text-gray-400">({product.reviews})</span>
        </div>

        <p className="text-[11px] text-orange-600 font-bold uppercase tracking-widest mb-1">
          {product.category}
        </p>
        
        <Link href={`/product/${product.id}`}>
          <h3 className="text-sm font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-orange-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center gap-2">
          <span className="text-base font-black text-gray-900">₹{product.price}</span>
          {product.originalPrice && (
            <span className="text-xs text-gray-400 line-through">₹{product.originalPrice}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
