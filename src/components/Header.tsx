import React from 'react';
import { ShoppingCart, Search } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Brand Name - Left */}
        <div className="flex-shrink-0">
          <h1 className="text-2xl font-extrabold tracking-tighter cursor-pointer group">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-red-600 group-hover:from-orange-500 group-hover:to-red-500 transition-all duration-300">
              Ma Baba
            </span>
            <span className="text-gray-900 ml-1.5 font-medium">Cloth Store</span>
          </h1>
        </div>
        
        {/* Search Field - Center */}
        <div className="flex-1 max-w-xl hidden md:block">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search for clothes..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-black focus:border-black sm:text-sm transition-all"
            />
          </div>
        </div>

        {/* Cart Icon - Right */}
        <div className="flex items-center gap-2">
          {/* Mobile Search Icon - visible on small screens */}
          <button className="md:hidden p-2 hover:bg-gray-100 rounded-full transition-colors">
            <Search className="w-6 h-6 text-gray-700" />
          </button>
          
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors relative" aria-label="Shopping Cart">
            <ShoppingCart className="w-6 h-6 text-gray-700" />
            <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              0
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
