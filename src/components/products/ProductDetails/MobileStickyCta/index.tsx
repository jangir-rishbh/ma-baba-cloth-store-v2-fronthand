'use client';

import { ShoppingBag, Zap } from 'lucide-react';

type MobileStickyCtaProps = {
  price: number;
  mrp?: number | null;
  alreadyInCart: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
};

function formatInr(value: number) {
  return value.toLocaleString('en-IN');
}

export default function MobileStickyCta({
  price,
  mrp,
  alreadyInCart,
  onAddToCart,
  onBuyNow,
}: MobileStickyCtaProps) {
  const showMrp = mrp != null && mrp > price;

  return (
    <div className="sm:hidden fixed bottom-0 inset-x-0 z-50 border-t border-gray-200 bg-white/95 backdrop-blur-md px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="flex items-center gap-2 max-w-7xl mx-auto">
        <div className="min-w-[72px] shrink-0">
          <p className="text-base font-black text-gray-900 leading-tight">
            ₹{formatInr(price)}
          </p>
          {showMrp && (
            <p className="text-[11px] text-gray-400 line-through leading-tight">
              ₹{formatInr(mrp!)}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onAddToCart}
          className={`flex-1 flex items-center justify-center gap-1.5 h-12 rounded-lg font-bold text-sm transition-colors ${
            alreadyInCart
              ? 'bg-orange-600 text-white'
              : 'bg-pink-600 text-white'
          }`}
        >
          <ShoppingBag size={16} />
          <span>{alreadyInCart ? 'GO TO CART' : 'ADD TO BAG'}</span>
        </button>
        <button
          type="button"
          onClick={onBuyNow}
          className="flex-1 flex items-center justify-center gap-1.5 h-12 rounded-lg font-bold text-sm border-2 border-gray-900 bg-white text-gray-900"
        >
          <Zap size={16} className="fill-current" />
          <span>BUY NOW</span>
        </button>
      </div>
    </div>
  );
}
