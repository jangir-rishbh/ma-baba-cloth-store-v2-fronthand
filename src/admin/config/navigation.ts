import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  FolderTree,
  Warehouse,
  Ticket,
  Star,
  Image,
  SlidersHorizontal,
  Settings,
  LogOut,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
};

export const adminNavItems: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, description: "Overview & analytics" },
  { label: "Products", href: "/admin/products", icon: Package, description: "Catalog management" },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag, description: "Order fulfillment" },
  { label: "Users", href: "/admin/users", icon: Users, description: "Customer accounts" },
  { label: "Categories", href: "/admin/categories", icon: FolderTree, description: "Product taxonomy" },
  { label: "Inventory", href: "/admin/inventory", icon: Warehouse, description: "Stock levels" },
  { label: "Coupons", href: "/admin/coupons", icon: Ticket, description: "Discount codes" },
  { label: "Reviews", href: "/admin/reviews", icon: Star, description: "Customer feedback" },
  { label: "Banners", href: "/admin/banners", icon: Image, description: "Homepage promos" },
  { label: "Variables", href: "/admin/variables", icon: SlidersHorizontal, description: "Product options & variants" },
  { label: "Settings", href: "/admin/settings", icon: Settings, description: "Store configuration" },
];

export const adminLogoutItem: AdminNavItem = {
  label: "Logout",
  href: "/",
  icon: LogOut,
  description: "Exit admin panel",
};
