'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronRight, 
  MapPin, 
  CreditCard, 
  ShieldCheck, 
  Truck, 
  ArrowLeft,
  CheckCircle2,
  Phone,
  User,
  Building
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/components/providers/CartProvider';
import { useSearchParams } from 'next/navigation';

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: 0.6,
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 }
};

export default function CheckoutPage() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <CheckoutContent />
    </React.Suspense>
  );
}

function CheckoutContent() {
  const { cartItems } = useCart();
  const searchParams = useSearchParams();
  const [directOrder, setDirectOrder] = useState<any>(null);
  
  useEffect(() => {
    const productId = searchParams.get('id');
    if (productId) {
      setDirectOrder([{
        product: {
          id: parseInt(productId),
          name: searchParams.get('name'),
          price: parseFloat(searchParams.get('price') || '0'),
          image: searchParams.get('image'),
        },
        quantity: parseInt(searchParams.get('quantity') || '1'),
        selectedSize: searchParams.get('size'),
        selectedColor: searchParams.get('color')
      }]);
    }
  }, [searchParams]);

  const checkoutItems = directOrder || cartItems.map(item => ({
    ...item,
    selectedSize: 'N/A',
    selectedColor: 'Default'
  }));

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    saveAddress: true
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const subtotal = checkoutItems.reduce((acc: number, item: any) => {
    const p = directOrder ? item.product : item.product;
    const q = directOrder ? item.quantity : (item.quantity || 1);
    const price = p?.price || 0;
    return acc + (price * q);
  }, 0);
  
  const shipping = 40;
  const discount = 150;
  const total = subtotal + shipping - discount;

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900 font-sans selection:bg-pink-100 selection:text-pink-600">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <button 
            onClick={() => window.history.back()} 
            className="flex items-center text-gray-500 hover:text-black transition-colors group"
          >
            <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            <span className="hidden sm:inline font-medium">Back</span>
          </button>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold bg-black text-white`}>1</span>
              <span className="hidden sm:inline ml-2 text-sm font-bold uppercase tracking-wider">Address</span>
            </div>
          </div>

          <div className="flex items-center text-green-600 font-bold text-sm bg-green-50 px-3 py-1.5 rounded-full">
            <ShieldCheck size={16} className="mr-1.5" />
            <span className="hidden sm:inline">Secure Checkout</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-12"
        >
          {/* Left Column: Form Section */}
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-white rounded-2xl shadow-sm border p-6 sm:p-10">
              <div className="flex items-center mb-8">
                <div className="p-3 bg-gray-50 rounded-xl mr-4">
                  <MapPin size={24} className="text-black" />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight">Delivery Address</h2>
                  <p className="text-gray-500 text-sm">Where should we send your order?</p>
                </div>
              </div>

              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input 
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        className="w-full pl-11 pr-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                      <input 
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+91 98765 43210"
                        className="w-full pl-11 pr-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Complete Address</label>
                  <div className="relative">
                    <Building className="absolute left-4 top-4 text-gray-400" size={18} />
                    <textarea 
                      name="address"
                      rows={3}
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="House No, Street Name, Area..."
                      className="w-full pl-11 pr-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium resize-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">City</label>
                    <input 
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="Mumbai"
                      className="w-full px-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">State</label>
                    <input 
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      placeholder="Maharashtra"
                      className="w-full px-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 ml-1">Pincode</label>
                    <input 
                      type="text"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleInputChange}
                      placeholder="400001"
                      className="w-full px-4 py-4 bg-gray-50 border-transparent border focus:bg-white focus:border-black rounded-xl transition-all outline-none font-medium"
                    />
                  </div>
                </div>

                <label className="flex items-center space-x-3 cursor-pointer group w-fit">
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      className="peer sr-only"
                      checked={formData.saveAddress}
                      onChange={(e) => setFormData(prev => ({ ...prev, saveAddress: e.target.checked }))}
                    />
                    <div className="w-5 h-5 border-2 border-gray-300 rounded peer-checked:bg-black peer-checked:border-black transition-all"></div>
                    <CheckCircle2 className="absolute top-0 left-0 w-5 h-5 text-white opacity-0 peer-checked:opacity-100 transition-opacity p-0.5" />
                  </div>
                  <span className="text-sm font-medium text-gray-600 group-hover:text-black transition-colors">Save this address for future orders</span>
                </label>
              </form>
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-6">
              <section className="bg-white rounded-2xl shadow-sm border p-6 sm:p-8">
                <h2 className="text-xl font-bold mb-6 flex items-center text-gray-900">
                  Order Summary
                  <span className="ml-3 bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-md">{checkoutItems.length} Items</span>
                </h2>

                <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {checkoutItems.map((item: any, idx: number) => {
                    const p = directOrder ? item.product : item.product;
                    const q = directOrder ? item.quantity : (item.quantity || 1);
                    const s = directOrder ? item.selectedSize : 'N/A';
                    
                    return (
                      <motion.div 
                        key={idx}
                        variants={itemVariants}
                        className="flex space-x-4 group"
                      >
                        <div className="relative w-20 h-24 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0">
                          {p?.image && (
                             <Image 
                               src={p.image} 
                               alt={p.name || 'Product'} 
                               fill
                               className="object-cover group-hover:scale-110 transition-transform duration-500"
                             />
                          )}
                        </div>
                        <div className="flex-grow">
                          <h3 className="font-bold text-sm line-clamp-1 text-gray-900">{p?.name || 'Product'}</h3>
                          <p className="text-gray-500 text-xs mt-1">
                            {directOrder ? `Size: ${s} | Color: ${item.selectedColor} | ` : ''}
                            Qty: {q}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-black text-gray-900">₹{(p?.price || 0) * q}</span>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-100">
                  <div className="flex justify-between text-gray-500 text-sm">
                    <span>Subtotal</span>
                    <span className="text-gray-900 font-medium">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-500 text-sm">
                    <span>Shipping</span>
                    <span className="text-green-600 font-bold">FREE</span>
                  </div>
                  <div className="flex justify-between text-gray-500 text-sm">
                    <span>Discount</span>
                    <span className="text-pink-600 font-bold">-₹{discount}</span>
                  </div>
                  <div className="flex justify-between items-end pt-4 border-t border-gray-100">
                    <div>
                      <span className="text-gray-500 text-xs block mb-1">Total Amount</span>
                      <span className="text-3xl font-black text-gray-900">₹{total}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-gray-500 block uppercase font-bold tracking-widest">Savings</span>
                      <span className="text-green-600 font-bold">₹{discount + shipping}</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setStep(2)}
                  className="w-full mt-8 bg-pink-600 hover:bg-pink-700 text-white py-5 rounded-xl font-black text-lg transition-all shadow-xl shadow-pink-900/20 active:scale-[0.98] flex items-center justify-center group"
                >
                  CONTINUE TO PAYMENT
                  <ChevronRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </button>
              </section>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="max-w-7xl mx-auto px-4 py-12 border-t mt-12 text-center">
        <div className="flex items-center justify-center space-x-6 text-gray-400 mb-4">
          <span className="text-xs font-bold uppercase tracking-widest">Privacy</span>
          <span className="text-xs font-bold uppercase tracking-widest">Terms</span>
          <span className="text-xs font-bold uppercase tracking-widest">Support</span>
        </div>
        <p className="text-gray-400 text-[10px] font-medium tracking-tight">
          © 2026 MA BABA CLOTH STORE. ALL RIGHTS RESERVED. ALL TRANSACTIONS ARE SECURE AND ENCRYPTED.
        </p>
      </footer>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </div>
  );
}
