import Link from 'next/link';
import React from 'react';

const categories = [
  'Men',
  'Women',
  'Kids',
  'Footwear',
  'Accessories'
];

const CategoryBar = () => {
  return (
    <nav className="bg-white border-b border-gray-100 overflow-x-auto scrollbar-hide shadow-sm">
      <div className="container mx-auto px-4">
        <ul className="flex items-center justify-start md:justify-center space-x-8 py-4 min-w-max">
          {categories.map((category) => (
            <li key={category} className="relative group">
              <Link
                href={`/category/${category.toLowerCase().replace(' ', '-')}`}
                className={`text-[13px] font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer whitespace-nowrap block
                  ${category === 'Sale' 
                    ? 'text-red-600 hover:text-red-700' 
                    : 'text-gray-600 hover:text-black'
                  }`}
              >
                {category}
                {/* Animated Underline */}
                <span className={`absolute -bottom-1 left-0 w-0 h-0.5 transition-all duration-300 group-hover:w-full
                  ${category === 'Sale' ? 'bg-red-600' : 'bg-black'}`} 
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default CategoryBar;
