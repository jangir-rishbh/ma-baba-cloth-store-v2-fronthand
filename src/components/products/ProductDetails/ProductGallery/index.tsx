'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Heart, X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { addToWishlist, removeFromWishlist } from '@/lib/api';
import { getStoredUser, notifyWishlistChange } from '@/lib/auth';
import { useToast } from '@/components/ui/ToastProvider';
import { useWishlist } from '@/components/providers/WishlistProvider';
import { useRouter } from 'next/navigation';
import { getOptimizedImageUrl } from '@/lib/cloudinary';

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
    color?: string;
    variant_id?: number;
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
  const [mainImgFallback, setMainImgFallback] = useState(false);

  const router = useRouter();
  const { showToast } = useToast();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const alreadyInWishlist = isInWishlist(productId, wishlistSnapshot?.color);

  const safeIndex = images.length
    ? Math.min(Math.max(0, currentImageIndex), images.length - 1)
    : 0;
  const mainSrc = images[safeIndex] || '';

  // Preload all gallery images silently into memory
  useEffect(() => {
    if (typeof window === 'undefined') return;
    images.forEach((src) => {
      if (src) {
        const img = new window.Image();
        img.src = src;
      }
    });
  }, [images]);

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
      showToast('Pehle login karein / Please login to add items to wishlist', 'error');
      const redirectUrl = typeof window !== 'undefined' ? window.location.pathname : '';
      router.push(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
      return;
    }

    setWishlistLoading(true);
    try {
      const added = await toggleWishlist(
        productId,
        wishlistSnapshot,
        wishlistSnapshot?.color,
        wishlistSnapshot?.variant_id
      );
      showToast(
        added
          ? wishlistSnapshot?.color
            ? `Added (${wishlistSnapshot.color}) to wishlist`
            : 'Added to wishlist'
          : wishlistSnapshot?.color
          ? `Removed (${wishlistSnapshot.color}) from wishlist`
          : 'Removed from wishlist',
        'success'
      );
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
          onMouseEnter={() => onSelectImage(idx)}
          className={`relative shrink-0 overflow-hidden rounded-md border-2 transition-all duration-150 ${
            safeIndex === idx
              ? 'border-gray-900 ring-2 ring-gray-900/20'
              : 'border-gray-200 hover:border-gray-400'
          } w-16 h-20 sm:w-[72px] sm:h-[90px] bg-stone-100`}
        >
          <Image
            src={getOptimizedImageUrl(imgUrl, "thumb")}
            alt=""
            fill
            unoptimized={true}
            sizes="120px"
            className="object-cover"
          />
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
            {mainSrc ? (
              <Image
                src={mainImgFallback ? mainSrc : getOptimizedImageUrl(mainSrc, "detail")}
                alt={productName}
                fill
                unoptimized={true}
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                onClick={() => setLightboxOpen(true)}
                onError={() => setMainImgFallback(true)}
                className="object-cover cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.02]"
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
                  ? 'bg-rose-600 text-white'
                  : 'bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white hover:text-rose-600'
              }`}
            >
              <Heart
                size={20}
                className={alreadyInWishlist ? 'fill-current text-white' : ''}
              />
            </button>

            {isNew && (
              <span className="absolute top-3 left-3 px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-white bg-black/80 rounded-sm">
                New
              </span>
            )}

            {images.length > 1 && (
              <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-sm text-white text-xs font-medium rounded-md pointer-events-none">
                {safeIndex + 1} / {images.length}
              </div>
            )}

            {/* Subtle Zoom Hint */}
            {mainSrc && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute bottom-3 left-3 p-2 rounded-full bg-white/80 hover:bg-white text-gray-700 shadow-xs opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Zoom image"
              >
                <ZoomIn size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Mobile / tablet horizontal thumbs */}
        {images.length > 1 && (
          <div className="flex lg:hidden gap-2 overflow-x-auto pb-1">{thumbs}</div>
        )}
      </div>

      {lightboxOpen && mainSrc && (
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

          <div className="relative max-h-[90vh] max-w-[95vw] w-[800px] h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <Image
              src={getOptimizedImageUrl(mainSrc, "zoom")}
              alt={productName}
              fill
              unoptimized={true}
              sizes="95vw"
              className="object-contain"
            />
          </div>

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
