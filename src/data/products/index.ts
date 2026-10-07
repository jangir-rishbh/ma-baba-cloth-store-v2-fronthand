const categories = ['Men', 'Women', 'Kids', 'Footwear', 'Accessories'];

export const dummyProducts = categories.flatMap((category, catIndex) => 
  Array.from({ length: 10 }, (_, i) => ({
    id: catIndex * 10 + i + 1,
    name: `${category} Premium ${['Shirt', 'Jacket', 'Trousers', 'Traditional Wear', 'Casual Wear', 'Formal Suite', 'Activewear', 'Accessories', 'Shoes', 'Hat'][i]}`,
    price: Math.floor(Math.random() * (5000 - 500) + 500),
    originalPrice: Math.floor(Math.random() * (7000 - 5000) + 5000),
    category: category,
    image: `https://images.unsplash.com/photo-${[
      '1617137968427-85924c800a22', // Men
      '1515886657613-9f3515b0c78f', // Women
      '1622290291468-a28f7a7dc6a8', // Kids
      '1549298916-b41d501d3772', // Footwear
      '1523275335684-37898b6baf30'  // Accessories
    ][catIndex]}?auto=format&fit=crop&q=80&w=400`,
    rating: (Math.random() * (5 - 3.5) + 3.5).toFixed(1),
    reviews: Math.floor(Math.random() * 500),
    isNew: i < 2,
    discount: Math.floor(Math.random() * 40) + 10
  }))
);
