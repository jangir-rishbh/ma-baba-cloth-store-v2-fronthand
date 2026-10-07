'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Heart, X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { addToWishlist, removeFromWishlist } from '@/lib/api';
import { getStoredUser, notifyWishlistChange } from '@/lib/auth';
import { useToast } from '@/components/ui/ToastProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { useRouter } from 'next/navigation';

type ProductGalleryProps = {
  productId: number;
  productName: string;
  images: string[];
  currentImageIndex: number;
  onSelectImage: (index: number) => void;
  isNew?: boolean;
  wishlistSnapshot: {
    name: string;
    price: number;
    image: string;
    rating: number;
  };
};

export default function ProductGallery({
  productId,
  productName,
  images,
  currentImageIndex,
  onSelectImage,
  isNew,
  wishlistSnapshot,
}: ProductGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [imageVisible, setImageVisible] = useState(true);
  const [displaySrc, setDisplaySrc] = useState(images[currentImageIndex] || '');

  const router = useRouter();
  const { showToast } = useToast();
  const { isInWishlist, wishlistItems, refreshWishlist } = useWishlist();
  const alreadyInWishlist = isInWishlist(productId);

  const safeIndex = images.length
    ? Math.min(currentImageIndex, images.length - 1)
    : 0;
  const mainSrc = images[safeIndex] || '';

  useEffect(() => {
    setImageVisible(false);
    const t = window.setTimeout(() => {
      setDisplaySrc(mainSrc);
      setImageVisible(true);
    }, 120);
    return () => window.clearTimeout(t);
  }, [mainSrc]);

  const goPrev = useCallback(() => {
    if (images.length < 2) return;
    onSelectImage((safeIndex - 1 + images.length) % images.length);
  }, [images.length, onSelectImage, safeIndex]);

  const goNext = useCallback(() => {
    if (images.length < 2) return;
    onSelectImage((safeIndex + 1) % images.length);
  }, [images.length, onSelectImage, safeIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxOpen, goPrev, goNext]);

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
        const item = wishlistItems.find((i) => i.product_id === productId);
        if (item) {
          await removeFromWishlist(item.id);
          notifyWishlistChange();
          await refreshWishlist();
          showToast('Removed from wishlist', 'success');
        }
      } else {
        await addToWishlist(user.id, productId, wishlistSnapshot);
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

  const thumbs = (
    <>
      {images.map((imgUrl, idx) => (
        <button
          key={`${imgUrl}-${idx}`}
          type="button"
          onClick={() => onSelectImage(idx)}
          className={`shrink-0 overflow-hidden rounded-md border-2 transition-all duration-200 ${
            safeIndex === idx
              ? 'border-pink-600 ring-1 ring-pink-600/30'
              : 'border-gray-200 hover:border-gray-400'
          } w-16 h-20 sm:w-[72px] sm:h-[90px]`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgUrl} alt="" className="h-full w-full object-cover" />
        </button>
      ))}
    </>
  );

  return (
    <>
      <div className="lg:sticky lg:top-24 space-y-3">
        <div className="flex gap-3">
          {/* Desktop vertical thumbs */}
          {images.length > 1 && (
            <div className="hidden lg:flex flex-col gap-2 max-h-[560px] overflow-y-auto pr-1 shrink-0">
              {thumbs}
            </div>
          )}

          <div className="relative flex-1 aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden group border border-gray-100">
            {displaySrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={displaySrc}
                alt={productName}
                onClick={() => displaySrc && setLightboxOpen(true)}
                className={`w-full h-full object-cover cursor-zoom-in transition-all duration-300 group-hover:scale-[1.02] ${
                  imageVisible ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-6xl font-bold text-gray-300">
                {productName.charAt(0)}
              </div>
            )}

            <button
              type="button"
              onClick={handleWishlistToggle}
              disabled={wishlistLoading}
              aria-label={alreadyInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`absolute top-3 right-3 p-2.5 rounded-full shadow-sm transition-all z-10 ${
                alreadyInWishlist
                  ? 'bg-pink-600 text-white'
                  : 'bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white hover:text-pink-600'
              }`}
            >
              <Heart size={20} className={alreadyInWishlist ? 'fill-current' : ''} />
            </button>

            {isNew && (
              <span className="absolute top-3 left-3 bg-black text-white px-3 py-1 text-xs font-bold uppercase tracking-wider rounded">
                New Arrival
              </span>
            )}

            {displaySrc && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ZoomIn size={14} />
                Zoom
              </button>
            )}
          </div>
        </div>

        {/* Mobile / tablet horizontal thumbs */}
        {images.length > 1 && (
          <div className="flex lg:hidden gap-2 overflow-x-auto pb-1">{thumbs}</div>
        )}
      </div>

      {lightboxOpen && displaySrc && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Product image zoom"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            aria-label="Close"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
            onClick={() => setLightboxOpen(false)}
          >
            <X size={24} />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
              >
                <ChevronLeft size={28} />
              </button>
              <button
                type="button"
                aria-label="Next image"
                className="absolute right-3 sm:right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
              >
                <ChevronRight size={28} />
              </button>
            </>
          )}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mainSrc}
            alt={productName}
            className="max-h-[90vh] max-w-[95vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          {images.length > 1 && (
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/80 font-medium">
              {safeIndex + 1} / {images.length}
            </p>
          )}
        </div>
      )}
    </>
  );
}
