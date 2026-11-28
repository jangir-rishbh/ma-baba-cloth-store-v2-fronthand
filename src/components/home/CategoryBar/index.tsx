'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { NAV_CATEGORIES } from '@/constants/categories';

const CategoryBar = () => {
  const pathname = usePathname();

  return (
    <nav className="border-t border-gray-100/90 bg-white overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="container mx-auto px-4 sm:px-6">
        <ul className="flex items-center justify-start md:justify-center gap-6 sm:gap-8 py-2.5 sm:py-3 min-w-max">
          {NAV_CATEGORIES.map((category) => {
            const href = `/category/${category.toLowerCase().replace(' ', '-')}`;
            const isActive =
              pathname === href ||
              (category === 'Men' && (pathname === '/' || pathname === '/category/men'));

            const isSale = category === 'Sale';

            return (
              <li key={category} className="relative group">
                <Link
                  href={href}
                  className={`text-[12px] sm:text-[13px] tracking-[0.08em] uppercase transition-colors duration-200 cursor-pointer whitespace-nowrap block py-0.5
                    ${
                      isActive
                        ? isSale
                          ? 'text-rose-600 font-bold'
                          : 'text-gray-950 font-semibold'
                        : isSale
                          ? 'text-rose-500 hover:text-rose-700 font-semibold'
                          : 'text-gray-600 hover:text-gray-950 font-medium'
                    }`}
                >
                  {category}

                  {/* Clean minimal indicator */}
                  <span
                    className={`absolute -bottom-2.5 sm:-bottom-3 left-0 right-0 h-[2px] rounded-full transition-all duration-200
                      ${
                        isActive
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
