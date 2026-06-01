export const dashboardStats = [
  { label: "Total Revenue", value: "₹4,28,560", change: "+12.4%", trend: "up" as const },
  { label: "Orders", value: "1,284", change: "+8.2%", trend: "up" as const },
  { label: "Products", value: "342", change: "+3", trend: "up" as const },
  { label: "Active Users", value: "8,921", change: "+156", trend: "up" as const },
];

export const recentOrders = [
  { id: "#ORD-9281", customer: "Priya Sharma", amount: "₹2,499", status: "Delivered", date: "24 May 2026" },
  { id: "#ORD-9280", customer: "Rahul Verma", amount: "₹1,899", status: "Shipped", date: "24 May 2026" },
  { id: "#ORD-9279", customer: "Ananya Patel", amount: "₹4,299", status: "Processing", date: "23 May 2026" },
  { id: "#ORD-9278", customer: "Vikram Singh", amount: "₹899", status: "Pending", date: "23 May 2026" },
  { id: "#ORD-9277", customer: "Sneha Reddy", amount: "₹3,199", status: "Delivered", date: "22 May 2026" },
];

export const users = [
  { id: "U-001", name: "Priya Sharma", email: "priya@email.com", orders: 12, joined: "Jan 2025", status: "Active" },
  { id: "U-002", name: "Rahul Verma", email: "rahul@email.com", orders: 8, joined: "Mar 2025", status: "Active" },
  { id: "U-003", name: "Ananya Patel", email: "ananya@email.com", orders: 24, joined: "Nov 2024", status: "VIP" },
  { id: "U-004", name: "Vikram Singh", email: "vikram@email.com", orders: 3, joined: "May 2026", status: "Active" },
];

export const categories = [
  { name: "Men", products: 86, slug: "men", status: "Active" },
  { name: "Women", products: 124, slug: "women", status: "Active" },
  { name: "Kids", products: 52, slug: "kids", status: "Active" },
  { name: "Footwear", products: 38, slug: "footwear", status: "Active" },
  { name: "Accessories", products: 42, slug: "accessories", status: "Active" },
];

export const inventory = [
  { sku: "SKU-M-001", product: "Classic Cotton Kurta", warehouse: "Main", qty: 48, reorder: 20 },
  { sku: "SKU-W-014", product: "Floral Summer Dress", warehouse: "Main", qty: 22, reorder: 15 },
  { sku: "SKU-K-007", product: "Kids Denim Jacket", warehouse: "East", qty: 5, reorder: 10 },
  { sku: "SKU-F-003", product: "Leather Sandals", warehouse: "Main", qty: 0, reorder: 25 },
];

export const coupons = [
  { code: "SUMMER26", discount: "20%", uses: "142/500", expires: "30 Jun 2026", status: "Active" },
  { code: "WELCOME10", discount: "10%", uses: "891/∞", expires: "—", status: "Active" },
  { code: "FLAT500", discount: "₹500 off", uses: "56/200", expires: "15 Jun 2026", status: "Active" },
  { code: "OLDCODE", discount: "15%", uses: "500/500", expires: "01 Apr 2026", status: "Expired" },
];

export const reviews = [
  { id: "R-01", product: "Classic Cotton Kurta", user: "Priya S.", rating: 5, comment: "Perfect fit and fabric quality!", date: "22 May" },
  { id: "R-02", product: "Floral Summer Dress", user: "Ananya P.", rating: 4, comment: "Beautiful design, slightly long delivery.", date: "20 May" },
  { id: "R-03", product: "Leather Sandals", user: "Rahul V.", rating: 3, comment: "Comfortable but sizing runs small.", date: "18 May" },
];

export const banners = [
  { id: "B-1", title: "Summer Sale – Up to 40% Off", placement: "Hero", status: "Live", clicks: "2.4k" },
  { id: "B-2", title: "New Arrivals – Women", placement: "Mid-page", status: "Live", clicks: "1.1k" },
  { id: "B-3", title: "Festive Collection", placement: "Sidebar", status: "Scheduled", clicks: "—" },
];
