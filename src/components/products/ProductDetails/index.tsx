'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, ArrowLeft } from 'lucide-react';
import { Product } from '@/types/product';
import { addToCart } from '@/lib/api';
import { getStoredUser, notifyCartChange } from '@/lib/auth';
import { useToast } from '@/components/ui/ToastProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useProductDetailVariant } from '@/hooks/useProductDetailVariant';
import ProductGallery from './ProductGallery';
import ProductBuyBox from './ProductBuyBox';
import ProductInfoSections from './ProductInfoSections';
import SimilarProducts from './SimilarProducts';
import MobileStickyCta from './MobileStickyCta';

interface ProductDetailsProps {
  product: Product;
  similarProducts?: Product[];
}

const CATEGORY_MAP: Record<number, string> = {
  1: 'Men',
  2: 'Women',
  3: 'Kids',
  4: 'Footwear',
  5: 'Accessories',
};

const ProductDetails: React.FC<ProductDetailsProps> = ({
  product,
  similarProducts = [],
}) => {
  const {
    isVariableProduct,
    colorKey,
    colorOptions,
    sizeKey,
    sizeOptions,
    selectedColor,
    selectedSize,
    currentImage,
    currentImageIndex,
    currentPrice,
    activeVariant,
    variantImages,
    outOfStock,
    selectColor,
    selectSize,
    selectImageIndex,
    usesEmbeddedSizes,
    variantSizes,
  } = useProductDetailVariant(product);

  const [quantity, setQuantity] = useState(1);

  const galleryImages = useMemo(() => {
    if (variantImages.length > 0) return variantImages;
    if (product.image?.trim()) return [product.image.trim()];
    return [];
  }, [variantImages, product.image]);

  const { showToast } = useToast();
  const { isInCart, refreshCart } = useCart();
  const router = useRouter();
  const alreadyInCart = activeVariant
    ? isInCart(activeVariant.id)
    : isInCart(product.id);

  const categorySlug = (
    (product.categoryId && CATEGORY_MAP[product.categoryId]) ||
    ''
  )
    .toLowerCase()
    .replace(' ', '-');

  const handleAddToCart = async () => {
    const user = getStoredUser();
    if (!user) {
      showToast('Please login to continue', 'error');
      router.push('/login');
      return;
    }

    if (usesEmbeddedSizes && !selectedSize) {
      showToast('Please select a size', 'error');
      return;
    }

    if (isVariableProduct && outOfStock) {
      showToast('This variation is out of stock', 'error');
      return;
    }

    if (alreadyInCart) {
      router.push('/cart');
      return;
    }

    const currentMrp =
      activeVariant?.mrp && activeVariant.mrp > 0
        ? activeVariant.mrp
        : (product.mrp ?? product.originalPrice ?? null);

    try {
      const res = await addToCart(user.id, quantity, activeVariant!.id, {
        name: product.name,
        price: currentPrice,
        mrp: currentMrp,
        image: currentImage,
        rating: Number(product.rating),
        categoryId: product.categoryId,
        isNew: product.isNew,
      });
      if (res.success) {
        notifyCartChange();
        await refreshCart();
        showToast('Added to bag', 'success');
      } else {
        showToast('Failed to add to bag', 'error');
      }
    } catch (error) {
      console.error(error);
      showToast('Something went wrong', 'error');
    }
  };

  const handleBuyNow = async () => {
    if (usesEmbeddedSizes && !selectedSize) {
      showToast('Please select a size', 'error');
      return;
    }

    if (isVariableProduct) {
      if (!activeVariant) {
        showToast('Please select all options', 'error');
        return;
      }
      if (outOfStock) {
        showToast('This variation is out of stock', 'error');
        return;
      }
    }

    const user = getStoredUser();
    if (!user) {
      showToast('Please login to continue', 'error');
      router.push('/login');
      return;
    }

    const currentMrp =
      activeVariant?.mrp && activeVariant.mrp > 0
        ? activeVariant.mrp
        : (product.mrp ?? product.originalPrice ?? null);

    const queryParams: Record<string, string> = {
      id: product.id.toString(),
      name: product.name,
      price: (currentPrice ?? 0).toString(),
      image: currentImage || '',
      quantity: quantity.toString(),
      variantId: activeVariant?.id?.toString() || '',
      size: selectedSize,
      color: selectedColor,
    };
    if (currentMrp != null && currentMrp > 0) {
      queryParams.mrp = currentMrp.toString();
    }

    const query = new URLSearchParams(queryParams).toString();
    router.push(`/checkout?${query}`);
  };

  const handleQuantityChange = (type: 'inc' | 'dec') => {
    if (type === 'inc') setQuantity((prev) => prev + 1);
    else if (type === 'dec' && quantity > 1) setQuantity((prev) => prev - 1);
  };

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const shareData = {
      title: product.name,
      text: product.brand
        ? `${product.brand} — ${product.name}`
        : product.name,
      url,
    };

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share(shareData);
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showToast('Link copied to clipboard', 'success');
        return;
      }
      showToast('Sharing is not supported on this device', 'error');
    } catch (err) {
      // User cancelled share — ignore AbortError
      if (err instanceof Error && err.name === 'AbortError') return;
      showToast('Could not share product', 'error');
    }
  };

  const price = currentPrice ?? 0;
  const mrp = product.mrp ?? product.originalPrice ?? null;

  return (
    <div className="bg-white min-h-screen pb-24 sm:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex items-center gap-4 mb-6 sm:mb-8">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex items-center text-sm font-bold text-gray-500 hover:text-black transition-colors"
          >
            <ArrowLeft size={16} className="mr-1" /> Back
          </button>
          <nav className="text-sm text-gray-500 font-medium min-w-0">
            <ol className="flex items-center space-x-2">
              <li>
                <Link href="/" className="hover:text-black">
                  Home
                </Link>
              </li>
              <ChevronRight size={14} className="shrink-0" />
              <li className="truncate">
                <Link
                  href={`/category/${categorySlug}`}
                  className="hover:text-black"
                >
                  {(product.categoryId && CATEGORY_MAP[product.categoryId]) ||
                    'Uncategorized'}
                </Link>
              </li>
              <ChevronRight size={14} className="shrink-0" />
              <li className="text-black truncate max-w-[120px] sm:max-w-[240px]">
                {product.name}
              </li>
            </ol>
          </nav>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          <ProductGallery
            productId={product.id}
            productName={product.name}
            images={galleryImages}
            currentImageIndex={currentImageIndex}
            onSelectImage={selectImageIndex}
            isNew={product.isNew}
            wishlistSnapshot={{
              name: product.name,
              price,
              image: currentImage || product.image || '',
              rating: Number(product.rating),
            }}
          />

          <ProductBuyBox
            product={product}
            currentPrice={currentPrice}
            isVariableProduct={isVariableProduct}
            colorKey={colorKey}
            colorOptions={colorOptions}
            selectedColor={selectedColor}
            onSelectColor={selectColor}
            usesEmbeddedSizes={Boolean(usesEmbeddedSizes)}
            variantSizes={variantSizes}
            sizeKey={sizeKey}
            sizeOptions={sizeOptions}
            selectedSize={selectedSize}
            onSelectSize={selectSize}
            outOfStock={outOfStock}
            quantity={quantity}
            onQuantityChange={handleQuantityChange}
            alreadyInCart={alreadyInCart}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onShare={handleShare}
          />
        </div>

        <ProductInfoSections product={product} />
        <SimilarProducts products={similarProducts} />
      </div>

      <MobileStickyCta
        price={price}
        mrp={mrp}
        alreadyInCart={alreadyInCart}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />
    </div>
  );
};

export default ProductDetails;
