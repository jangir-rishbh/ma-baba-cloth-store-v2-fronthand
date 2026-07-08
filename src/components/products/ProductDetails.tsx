'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Star,
  ShoppingBag,
  Zap,
  Heart,
  Share2,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  RotateCcw,
  Truck,
  ArrowLeft,
} from 'lucide-react';
import { Product } from '@/types/product';
import { addToCart } from '@/lib/api';
import { getStoredUser, notifyCartChange } from '@/lib/auth';
import { useToast } from '@/components/ui/ToastProvider';
import { useCart } from '@/components/providers/CartProvider';
import { useProductDetailVariant } from '@/hooks/useProductDetailVariant';
import ProductColorSwatches from '@/components/products/ProductColorSwatches';

interface ProductDetailsProps {
  product: Product;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({ product }) => {
  const CATEGORY_MAP: Record<number, string> = {
    1: "Men",
    2: "Women",
    3: "Kids",
    4: "Footwear",
    5: "Accessories",
  };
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
    displayStock,
    selectColor,
    selectSize,
    selectThumbnail,
    selectImageIndex,
    variantThumbnails,
    usesEmbeddedSizes,
    variantSizes,
    availableSizes,
  } = useProductDetailVariant(product);

  const [mainImage, setMainImage] = useState(product.image);
  const [imageVisible, setImageVisible] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setImageVisible(false);
    const t = window.setTimeout(() => {
      setMainImage(currentImage);
      setImageVisible(true);
    }, 150);
    return () => window.clearTimeout(t);
  }, [currentImage]);

  const { showToast } = useToast();
  const { isInCart, refreshCart } = useCart();
  const router = useRouter();
  const alreadyInCart = activeVariant ? isInCart(activeVariant.id) : isInCart(product.id);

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

    try {
      console.log('DEBUG: activeVariant:', activeVariant);
      const res = await addToCart(user.id, quantity, activeVariant!.id, {
        name: product.name,
        price: currentPrice,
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

    const query = new URLSearchParams({
      id: product.id.toString(),
      name: product.name,
      price: (currentPrice ?? 0).toString(),
      image: currentImage || '',
      quantity: quantity.toString(),
      variantId: activeVariant?.id?.toString() || '',
      size: selectedSize,
      color: selectedColor,
    }).toString();

    router.push(`/checkout?${query}`);
  };

  const handleQuantityChange = (type: 'inc' | 'dec') => {
    if (type === 'inc') setQuantity((prev) => prev + 1);
    else if (type === 'dec' && quantity > 1) setQuantity((prev) => prev - 1);
  };

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => window.history.back()}
            className="flex items-center text-sm font-bold text-gray-500 hover:text-black transition-colors"
          >
            <ArrowLeft size={16} className="mr-1" /> Back
          </button>
          <nav className="text-sm text-gray-500 font-medium">
            <ol className="flex items-center space-x-2">
              <li>
                <Link href="/" className="hover:text-black">
                  Home
                </Link>
              </li>
              <ChevronRight size={14} />
              <li>
                <Link
                  href={`/category/${((product.categoryId && CATEGORY_MAP[product.categoryId]) || '').toLowerCase().replace(' ', '-')}`}
                  className="hover:text-black"
                >
                  {(product.categoryId && CATEGORY_MAP[product.categoryId]) || 'Uncategorized'}
                </Link>
              </li>
              <ChevronRight size={14} />
              <li className="text-black truncate max-w-[150px] sm:max-w-none">{product.name}</li>
            </ol>
          </nav>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-4">
            <div className="relative aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden group">
              <img
                src={mainImage || ''}
                alt={product.name}
                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
                  imageVisible ? 'opacity-100' : 'opacity-0'
                }`}
              />
              <button className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors">
                <Heart size={20} className="text-gray-700" />
              </button>
              {product.isNew && (
                <span className="absolute top-4 left-4 bg-black text-white px-3 py-1 text-xs font-bold uppercase tracking-wider rounded">
                  New Arrival
                </span>
              )}
            </div>

            {/* Gallery thumbnails — all images for the selected variant */}
            {isVariableProduct && variantImages.length > 1 && (
              <div className="flex gap-3 pb-2 overflow-x-auto">
                {variantImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectImageIndex(idx)}
                    className={`w-[100px] h-[120px] shrink-0 rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-105 ${
                      currentImageIndex === idx
                        ? 'border-black'
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}


          </div>

          <div className="flex flex-col">
            <div className="border-b pb-6">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                  <p className="text-lg text-gray-500 font-medium mb-4">{(product.categoryId && CATEGORY_MAP[product.categoryId]) || 'Uncategorized'}</p>
                </div>
                <button className="p-2 text-gray-400 hover:text-black transition-colors">
                  <Share2 size={22} />
                </button>
              </div>

              <div className="flex items-center space-x-4 mb-6">
                <div className="flex items-center bg-green-50 px-2 py-1 rounded">
                  <span className="text-green-700 font-bold mr-1">{product.rating}</span>
                  <Star size={14} className="fill-green-700 text-green-700" />
                </div>
              </div>

              {/* Color selector — above price */}
              {isVariableProduct && colorOptions.length > 0 && colorKey && (
                <div className="mb-5">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-3">
                    {colorKey}
                  </h3>
                  <ProductColorSwatches
                    colors={colorOptions}
                    selectedColor={selectedColor}
                    colorKey={colorKey}
                    variants={product.variants || []}
                    fallbackImage={product.image}
                    onSelectColor={selectColor}
                  />
                </div>
              )}

              {/* Size selector — embedded sizes (new system) */}
              {isVariableProduct && usesEmbeddedSizes && variantSizes.length > 0 && (
                <div className="mb-5">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                      Select Size
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {variantSizes.map((vs) => {
                      const isOutOfStock = vs.stock <= 0;
                      return (
                        <button
                          key={vs.size}
                          type="button"
                          onClick={() => !isOutOfStock && selectSize(vs.size)}
                          disabled={isOutOfStock}
                          className={`flex items-center justify-center min-w-[56px] h-12 px-4 rounded-full border font-bold transition-all ${
                            selectedSize === vs.size
                              ? 'border-pink-600 text-pink-600 bg-pink-50'
                              : isOutOfStock
                                ? 'border-gray-100 text-gray-300 cursor-not-allowed line-through'
                                : 'border-gray-200 text-gray-900 hover:border-black'
                          }`}
                        >
                          {vs.size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size selector — attribute-based (legacy system) */}
              {isVariableProduct && product.variants && !usesEmbeddedSizes && sizeOptions.length > 0 && (
                <div className="mb-5">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">
                      Select {sizeKey || 'Size'}
                    </h3>
                    <button
                      type="button"
                      className="text-sm font-bold text-pink-600 hover:underline uppercase tracking-tight"
                    >
                      Size Chart
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {sizeOptions.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => selectSize(size)}
                        className={`flex items-center justify-center min-w-[56px] h-12 px-4 rounded-full border font-bold transition-all ${
                          selectedSize === size
                            ? 'border-pink-600 text-pink-600 bg-pink-50'
                            : 'border-gray-200 text-gray-900 hover:border-black'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-baseline space-x-3">
                <span
                  key={currentPrice}
                  className="text-3xl font-black text-gray-900 transition-all duration-300"
                >
                  ₹{currentPrice}
                </span>
              </div>
              <p className="text-green-600 text-sm font-bold mt-1">inclusive of all taxes</p>
              {isVariableProduct && (
                <p
                  className={`text-sm font-semibold mt-2 ${outOfStock ? 'text-rose-600' : 'text-emerald-600'}`}
                >
                  {outOfStock
                    ? 'Out of stock for this combination'
                    : `${displayStock} in stock`}
                </p>
              )}
            </div>

            <div className="py-6 border-b">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-4">Quantity</h3>
              <div className="flex items-center space-x-4 w-fit border border-gray-300 rounded-full px-2 py-1">
                <button
                  onClick={() => handleQuantityChange('dec')}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-900"
                >
                  <Minus size={18} strokeWidth={2.5} />
                </button>
                <span className="w-8 text-center font-bold text-lg text-gray-900">{quantity}</span>
                <button
                  onClick={() => handleQuantityChange('inc')}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-900"
                >
                  <Plus size={18} strokeWidth={2.5} />
                </button>
              </div>
            </div>

            <div className="py-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={handleAddToCart}
                className={`flex items-center justify-center space-x-2 h-14 rounded-lg font-bold text-lg transition-colors shadow-lg ${
                  alreadyInCart
                    ? 'bg-orange-600 hover:bg-orange-700 text-white'
                    : 'bg-pink-600 text-white hover:bg-pink-700 shadow-pink-100'
                }`}
              >
                <ShoppingBag size={20} />
                <span>{alreadyInCart ? 'GO TO CART' : 'ADD TO BAG'}</span>
              </button>
              <button
                onClick={handleBuyNow}
                className="flex items-center justify-center space-x-2 border-2 border-gray-900 bg-white text-gray-900 h-14 rounded-lg font-bold text-lg hover:bg-gray-50 transition-colors"
              >
                <Zap size={20} className="fill-current" />
                <span>BUY NOW</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y">
              <div className="flex items-center space-x-3 text-gray-600">
                <Truck size={24} strokeWidth={1.5} />
                <span className="text-xs font-medium leading-tight">Fast Delivery Available</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-600">
                <RotateCcw size={24} strokeWidth={1.5} />
                <span className="text-xs font-medium leading-tight">14 Days Easy Return</span>
              </div>
              <div className="flex items-center space-x-3 text-gray-600">
                <ShieldCheck size={24} strokeWidth={1.5} />
                <span className="text-xs font-medium leading-tight">100% Original Products</span>
              </div>
            </div>

            <div className="py-8 space-y-4">
              <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide">Product Details</h3>
              <p className="text-gray-600 leading-relaxed">
                Experience ultimate comfort and style with this premium {((product.categoryId && CATEGORY_MAP[product.categoryId]) || 'product').toLowerCase()}.
                Crafted from high-quality materials, this piece offers a perfect blend of durability and
                elegance. Whether you&apos;re heading to a casual outing or a formal event, this{' '}
                {product.name} is designed to make a statement.
              </p>
              <ul className="list-disc pl-5 space-y-2 text-gray-600">
                <li>Material: 100% Premium Cotton</li>
                <li>Fit: Regular Fit</li>
                <li>Neck: Round Neck</li>
                <li>Pattern: Solid</li>
                <li>Wash Care: Machine Wash</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
