import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/profile",
        "/orders",
        "/checkout",
        "/cart",
        "/login",
        "/register",
        "/forgot-password",
        "/addresses",
        "/wishlist",
      ],
    },
    sitemap: "https://www.mababa.store/sitemap.xml",
  };
}
