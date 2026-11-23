'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { NAV_CATEGORIES } from '@/constants/categories';

const CategoryBar = () => {
  const pathname = usePathname();

  return (
    <nav className="bg-white border-b border-gray-100 overflow-x-auto scrollbar-hide shadow-sm">
      <div className="container mx-auto px-4">
        <ul className="flex items-center justify-start md:justify-center space-x-8 py-4 min-w-max">
          {NAV_CATEGORIES.map((category) => {
            const href = `/category/${category.toLowerCase().replace(' ', '-')}`;
            const isActive =
              pathname === href ||
              (category === 'Men' && (pathname === '/' || pathname === '/category/men'));

            return (
              <li key={category} className="relative group">
                <Link
                  href={href}
                  className={`text-[13px] font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer whitespace-nowrap block
                    ${isActive 
                      ? (category === 'Sale' ? 'text-red-700' : 'text-black')
                      : (category === 'Sale' 
                        ? 'text-red-600 hover:text-red-700' 
                        : 'text-gray-600 hover:text-black')
                    }`}
                >
                  {category}
                  {/* Animated Underline */}
                  <span className={`absolute -bottom-1 left-0 h-0.5 transition-all duration-300 
                    ${isActive ? 'w-full' : 'w-0 group-hover:w-full'}
                    ${category === 'Sale' ? 'bg-red-600' : 'bg-black'}`} 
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
