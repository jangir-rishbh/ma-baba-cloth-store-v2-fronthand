export const CATEGORIES = [
  "Men",
  "Women",
  "Kids",
  "Footwear",
  "Accessories",
] as const;

export const NAV_CATEGORIES = [
  ...CATEGORIES,
  "New Arrivals",
  "Sale",
] as const;
