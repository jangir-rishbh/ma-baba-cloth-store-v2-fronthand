# Ma Baba Cloth Store v2 — Customer Website (`frontend`)

This is the customer-facing **E-Commerce Storefront** for **Ma Baba Cloth Store** (`mababa.store`), built with **Next.js 16**, **React 19**, **TypeScript**, and **Tailwind CSS 4**. It is designed to deliver a fast, smooth, mobile-first shopping experience across phones, tablets, and desktops.

---

## Key Highlights for Clients

- **Modern, Mobile-First UI:** Smooth animations (**Framer Motion**), clean layouts, and a **Mobile Sticky Buy / Add-to-Cart CTA** designed to improve mobile conversions.
- **Fast Loading & SEO-Friendly:** Automatic **AVIF/WebP** image optimization, 30-day image caching, lazy-loaded category sections, and a **Predictive Scroll Preloader**.
- **End-to-End Shopping Experience:** Everything from category browsing and variant selection to Razorpay/COD checkout, step-by-step order tracking, and invoice viewing in one seamless flow.
- **Instant Catalog Updates:** Supports **On-Demand ISR Revalidation** (`/api/revalidate`) so updates made in the admin panel reflect promptly on the website.

---

## Feature Overview (Page by Page)

### 1. Home Page & Navigation (`/`)
- **Hero Banner:** Highlights featured collections and promotions
- **Category Bar:** Quick navigation across key categories
- **Lazy Category Sections:** Sections load on scroll to keep initial page load fast
- **Predictive Scroll Preloader:** Preloads upcoming product sections for smoother browsing
- Responsive **Header**, **Footer**, and connectivity-aware **Backend Status Banner**

### 2. Category & Product Discovery
- Dynamic 3-level category & subcategory pages (`/category/[slug]` and `/[category]/[subcategory]/[slug]`)
- **Infinite Product Grid:** Seamless continuous browsing without full page reloads
- **Product Cards** with inline color swatches and skeleton loaders

### 3. Product Detail Page (`/product/[id]`)
- **Product Gallery:** Multi-image viewer for product photos
- **Color Swatches & Variant Selector:** Updates pricing, images, and availability dynamically
- **Size Chart Modal:** Helps customers pick the right fit
- **Product Buy Box:** Add to Cart, Buy Now, and delivery info
- **Product Info Sections:** Description, specifications, and policies
- **Similar Products:** Cross-sell recommendations
- **Mobile Sticky CTA:** Persistent bottom purchase bar on mobile devices

### 4. Customer Account & Authentication
- **Register (`/register`):** International phone input (`react-phone-input-2`) and OTP verification flow
- **Login (`/login`):** Secure customer login
- **Forgot Password (`/forgot-password`):** OTP-based password recovery
- **Profile (`/profile`):** Account info, password requirement checks, and preference toggles
- **Addresses (`/addresses`):** Manage multiple saved delivery addresses and choose a default

### 5. Cart, Wishlist & Checkout
- **Wishlist (`/wishlist`):** Save favorite products for later purchase
- **Cart (`/cart`):**
  - Quantity controls and item removal (`CartItemCard`)
  - Pincode & delivery info (`CartDeliveryInfo`)
  - Pricing, discount, and shipping summary (`CartOrderSummary`)
- **Checkout (`/checkout`):**
  - Saved address picker (`AddressSelectModal`)
  - Payment method selector (`PaymentMethodSelector` — online payment / COD)
  - Order confirmation screen (`OrderPlacedSuccess`)

### 6. Order Management & Tracking
- **My Orders (`/orders`):** Complete list of past and active orders
- **Order Detail (`/orders/[id]`):** Full order breakdown with **Customer Invoice Modal**
- **Customer Order Actions:** Cancel or request returns on eligible orders
- **Order Tracking (`/orders/[id]/track`):** Visual step-by-step **Order Tracking Stepper**

### 7. Informational & Legal Pages
- About (`/about`), Blog (`/blog`), FAQ (`/faq`), Privacy Policy (`/privacy`), and Terms & Conditions (`/terms`)

---

## Technical Highlights

- **Framework:** Next.js `16.2.6` (App Router), React `19.2.4`, TypeScript `5`
- **Styling & Motion:** Tailwind CSS `4`, Framer Motion `12`, Lucide Icons
- **Backend Proxy:** `/api/backend/*` rewrite connects cleanly to the Django backend (`BACKEND_URL` / `NEXT_PUBLIC_API_URL`)
- **Image Optimization:** AVIF & WebP formats, 30-day cache TTL, configured for `res.cloudinary.com`, `**.supabase.co`, and Unsplash
- **On-Demand Revalidation:** `/api/revalidate` endpoint refreshes cached pages after admin updates
- **UX Polish:** Skeleton loaders for key screens and global toast notifications

---

## Local Setup (Developer Quick Start)

1. Install dependencies:
   ```powershell
   npm install
   ```
2. Configure `.env.local`:
   - `NEXT_PUBLIC_API_URL` (e.g., `http://127.0.0.1:8000` for local dev)
   - `BACKEND_URL` (e.g., `http://127.0.0.1:8000` for local dev)
   - `NEXT_PUBLIC_SITE_URL` (e.g., `https://www.mababa.store`)
3. Run the development server:
   ```powershell
   npm run dev
   ```
4. Build and run for production:
   ```powershell
   npm run build
   npm run start
   ```
5. Open in browser: `http://localhost:3000`

> **Note:** Make sure `django-backend` is running on port `8000` for live data during local development.
