# IQQA Web (Standalone React + Vite + TypeScript)

A standalone Blinkit-inspired quick-commerce React web frontend built using the copied brand assets, categories, banners, and product imagery from the IQQA app.

**Zero connection** to the original Flutter `iqqa_user_app-main` folder — all images and catalog data live locally inside this folder (`public/assets/` and `src/data/catalog.ts`). You can move this folder anywhere on your computer and it runs completely independently.

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

## Features
- Blinkit-inspired layout: sticky header with **Delivery in 10 minutes** location picker, rotating search bar, and green **My Cart** button
- Slide-over **Cart Drawer** with free-delivery progress bar, item steppers, coupons (`WELCOME20`, `FRESH50`, `IQQA10`), and bill breakdown
- Full-width hero banner + 3-card promo strip + 8-category tile grid + horizontal product shelves with scroll arrows
- All 34 products, 8 categories, 3 promo banners, and brand assets copied locally
- Complete multi-page flows: Home, Categories, Category Listing (with subcategory sidebar & filters), Deals, Live Search, Product Details (with variant picker), Full Cart, Checkout, Order Success, Orders & Order Details, Profile & Favorites, Saved Addresses, and Help & Support
- Full local persistence via `localStorage` (cart, addresses, orders, favorites, recent searches, profile)
- Responsive desktop & mobile layouts with floating bottom navigation on mobile/tablet
