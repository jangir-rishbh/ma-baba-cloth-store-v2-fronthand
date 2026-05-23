'use client';

import React, { useState } from 'react';
import { Star, ShoppingBag, Zap, Heart, Share2, ChevronRight, Minus, Plus, ShieldCheck, RotateCcw, Truck } from 'lucide-react';
import { Product } from '@/types/product';

interface ProductDetailsProps {
  product: Product;
}

const ProductDetails: React.FC<ProductDetailsProps> = ({ product }) => {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('Default');
  const [quantity, setQuantity] = useState<number>(1);
  const [mainImage, setMainImage] = useState<string>(product.image);

  // Mock data for extra details
  const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
  const colors = [
    { name: 'Default', hex: '#374151' },
    { name: 'Navy', hex: '#1e3a8a' },
    { name: 'Black', hex: '#000000' },
    { name: 'Charcoal', hex: '#4b5563' }
  ];
  
  // Create a gallery from the main image (mocking variations)
  const gallery = [
    product.image,
    `${product.image}&blur=1`,
    `${product.image}&sat=-100`,
    `${product.image}&sepia=50`
  ];

  const handleQuantityChange = (type: 'inc' | 'dec') => {
    if (type === 'inc') setQuantity(prev => prev + 1);
    else if (type === 'dec' && quantity > 1) setQuantity(prev => prev - 1);
  };

  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : product.discount;

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <nav className="flex mb-8 text-sm text-gray-500 font-medium">
          <ol className="flex items-center space-x-2">
            <li><a href="/" className="hover:text-black">Home</a></li>
            <ChevronRight size={14} />
            <li><a href={`/category/${product.category.toLowerCase().replace(' ', '-')}`} className="hover:text-black">{product.category}</a></li>
            <ChevronRight size={14} />
            <li className="text-black truncate max-w-[150px] sm:max-w-none">{product.name}</li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column: Image Section */}
          <div className="space-y-4">
            <div className="relative aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden group">
              <img 
                src={mainImage} 
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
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
            
            {/* Thumbnail Gallery */}
            <div className="grid grid-cols-4 gap-4">
              {gallery.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setMainImage(img)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    mainImage === img ? 'border-black' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Product Info */}
          <div className="flex flex-col">
            <div className="border-b pb-6">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                  <p className="text-lg text-gray-500 font-medium mb-4">{product.category}</p>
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
                <span className="text-gray-400">|</span>
                <span className="text-gray-600 font-medium">{product.reviews} Ratings</span>
              </div>

              <div className="flex items-baseline space-x-3">
                <span className="text-3xl font-black">₹{product.price}</span>
                {product.originalPrice && (
                  <>
                    <span className="text-xl text-gray-400 line-through">₹{product.originalPrice}</span>
                    <span className="text-xl font-bold text-orange-500">({discountPercentage}% OFF)</span>
                  </>
                )}
              </div>
              <p className="text-green-600 text-sm font-bold mt-1">inclusive of all taxes</p>
            </div>

            {/* Select Color */}
            <div className="py-6 border-b">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-4">Select Color</h3>
              <div className="flex flex-wrap gap-3">
                {colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => setSelectedColor(color.name)}
                    className={`group relative flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                      selectedColor === color.name ? 'border-black' : 'border-transparent'
                    }`}
                  >
                    <span 
                      className="w-8 h-8 rounded-full border border-gray-200"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="absolute -top-8 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {color.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Select Size */}
            <div className="py-6 border-b">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">Select Size</h3>
                <button className="text-sm font-bold text-pink-600 hover:underline uppercase tracking-tight">Size Chart</button>
              </div>
              <div className="flex flex-wrap gap-3">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`flex items-center justify-center min-w-[56px] h-12 rounded-full border font-bold transition-all ${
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

            {/* Quantity Selector */}
            <div className="py-6 border-b">
              <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900 mb-4">Quantity</h3>
              <div className="flex items-center space-x-4 w-fit border rounded-full px-2 py-1">
                <button 
                  onClick={() => handleQuantityChange('dec')}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <Minus size={18} />
                </button>
                <span className="w-8 text-center font-bold text-lg">{quantity}</span>
                <button 
                  onClick={() => handleQuantityChange('inc')}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="py-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button className="flex items-center justify-center space-x-2 bg-pink-600 text-white h-14 rounded-lg font-bold text-lg hover:bg-pink-700 transition-colors shadow-lg shadow-pink-100">
                <ShoppingBag size={20} />
                <span>ADD TO BAG</span>
              </button>
              <button className="flex items-center justify-center space-x-2 border-2 border-gray-900 bg-white text-gray-900 h-14 rounded-lg font-bold text-lg hover:bg-gray-50 transition-colors">
                <Zap size={20} className="fill-current" />
                <span>BUY NOW</span>
              </button>
            </div>

            {/* Trust Badges */}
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

            {/* Product Description */}
            <div className="py-8 space-y-4">
              <h3 className="text-lg font-bold text-gray-900 uppercase tracking-wide">Product Details</h3>
              <p className="text-gray-600 leading-relaxed">
                Experience ultimate comfort and style with this premium {product.category.toLowerCase()}. 
                Crafted from high-quality materials, this piece offers a perfect blend of durability and elegance. 
                Whether you're heading to a casual outing or a formal event, this {product.name} is designed to make a statement.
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
