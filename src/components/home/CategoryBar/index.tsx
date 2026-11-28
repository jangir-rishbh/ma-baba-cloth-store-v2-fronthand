'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { NAV_CATEGORIES } from '@/constants/categories';

const CategoryBar = () => {
  const pathname = usePathname();

  return (
    <nav className="relative border-t border-gray-100/80 bg-white/95 overflow-x-auto touch-pan-x [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="container mx-auto px-3.5 sm:px-6">
        <ul className="flex items-center justify-start md:justify-center gap-5 sm:gap-8 py-2 sm:py-2.5 min-w-max">
          {NAV_CATEGORIES.map((category) => {
            const href = `/category/${category.toLowerCase().replace(' ', '-')}`;
            const isActive = pathname === href;
            const isSale = category === 'Sale';

            return (
              <li key={category} className="relative group shrink-0">
                <Link
                  href={href}
                  className={`text-[11.5px] sm:text-[12.5px] tracking-[0.08em] sm:tracking-[0.1em] uppercase transition-colors duration-200 cursor-pointer whitespace-nowrap block py-1 px-0.5
                    ${isActive
                      ? isSale
                        ? 'text-rose-600 font-bold'
                        : 'text-gray-950 font-bold'
                      : isSale
                        ? 'text-rose-600 hover:text-rose-700 font-semibold'
                        : 'text-gray-600 hover:text-gray-950 font-medium'
                    }`}
                >
                  {category}

                  {/* Clean minimal indicator */}
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full transition-all duration-200
                      ${isActive
                        ? isSale
                          ? 'bg-rose-600 opacity-100'
                          : 'bg-gray-950 opacity-100'
                        : isSale
                          ? 'bg-rose-600 opacity-0 group-hover:opacity-100'
                          : 'bg-gray-950 opacity-0 group-hover:opacity-100'
                      }`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};

export default CategoryBar;
