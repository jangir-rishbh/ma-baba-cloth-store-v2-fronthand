import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import LayoutContent from "@/components/layout/LayoutContent";
import AppProviders from "@/components/providers/AppProviders";

import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.mababa.store"),
  title: {
    default: "Ma Baba Cloth Store | Premium Clothing & Ethnic Apparel",
    template: "%s | Ma Baba Cloth Store",
  },
  description: "Ma Baba Cloth Store — Authentic everyday comfort and festive elegance with premium textiles, sarees, and modern apparel.",
  applicationName: "Ma Baba Cloth Store",
  authors: [{ name: "Ma Baba Cloth Store" }],
  generator: "Next.js",
  keywords: [
    "Ma Baba Cloth Store",
    "mababa store",
    "mababa.store",
    "online clothing store",
    "ethnic wear",
    "sarees",
    "men clothing",
    "women collection",
    "kids clothing",
    "traditional apparel",
  ],
  alternates: {
    canonical: "https://www.mababa.store",
  },
  verification: {
    google: "1p1kP5PHhOBO6z8D7Lk5VCxqOZZIn2dAXXW4yr4u3Ws",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.mababa.store",
    siteName: "Ma Baba Cloth Store",
    title: "Ma Baba Cloth Store | Premium Clothing & Ethnic Apparel",
    description: "Shop premium everyday comfort and festive elegance at Ma Baba Cloth Store.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 1200,
        alt: "Ma Baba Cloth Store",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ma Baba Cloth Store",
    description: "Shop premium everyday comfort and festive elegance at Ma Baba Cloth Store.",
    images: ["/logo.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png", sizes: "192x192" },
      { url: "/logo.png", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/logo.png" },
    ],
    shortcut: ["/favicon.ico"],
  },
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://www.mababa.store/#website",
  name: "Ma Baba Cloth Store",
  alternateName: [
    "Ma Baba Store",
    "Ma Baba Cloth",
    "MB Cloth Store",
  ],
  url: "https://www.mababa.store/",
  publisher: {
    "@type": "Organization",
    "@id": "https://www.mababa.store/#organization",
    name: "Ma Baba Cloth Store",
    url: "https://www.mababa.store/",
    logo: {
      "@type": "ImageObject",
      url: "https://www.mababa.store/logo.png",
    },
  },
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://www.mababa.store/?search={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

const storeJsonLd = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  "@id": "https://www.mababa.store/#organization",
  name: "Ma Baba Cloth Store",
  url: "https://www.mababa.store/",
  logo: "https://www.mababa.store/logo.png",
  image: "https://www.mababa.store/logo.png",
  telephone: "+91 88755 89221",
  email: "support@mababa.store",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Jaipur",
    addressRegion: "Rajasthan",
    addressCountry: "IN",
  },
  priceRange: "₹₹",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta
          name="google-site-verification"
          content="1p1kP5PHhOBO6z8D7Lk5VCxqOZZIn2dAXXW4yr4u3Ws"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-gray-50">
        <AppProviders>
          <LayoutContent>{children}</LayoutContent>
        </AppProviders>
      </body>
    </html>
  );
}
