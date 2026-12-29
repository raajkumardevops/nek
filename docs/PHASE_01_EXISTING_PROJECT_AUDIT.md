# NEK — Phase 01: Existing Project Audit

**Date:** 2026-12-28  
**Scope:** Read-only audit of the existing NEK (Never Ending Keepsake) codebase, database migrations, storage configuration, and catalogue structure prior to restructuring into 5 collections × 5 products (25 products total).

---

## 1. Executive Summary

- The NEK application is a React + Vite + TypeScript + Tailwind CSS v4 + Zustand + React Router + Supabase application.
- The current catalogue is stored in PostgreSQL (`public.categories`, `public.products`, `public.product_images`) and was seeded via `supabase/migrations/20261212000400_sample_catalogue_seed.sql` with **5 collections** and **17 products**.
- Customer-facing pages fetch live catalogue data from Supabase via `src/services/catalogueService.ts`.
- Historical `enquiries` (`product_id ON DELETE SET NULL`), `orders` (`enquiry_id ON DELETE RESTRICT`), and `order_items` (`product_id ON DELETE SET NULL`, `product_name`, `unit_price`, `customisation_snapshot`) are designed to preserve historical records even if products are retired or deactivated.
- The **Custom Bouquet Studio** (`/studio`) is decoupled from `public.products` and `public.categories`; it uses static assets in `public/studio/` and `studio_designs` private storage.

---

## 2. Existing Project Architecture

- **Frontend:** React, Vite, TypeScript, Tailwind CSS v4, React Router, Motion, Zustand (Studio).
- **Backend:** Supabase (PostgreSQL, Auth, Storage, RLS, RPCs).
- **Public Routing:** `src/routes/PublicRoutes.tsx`
- **Admin Routing:** `src/routes/AdminRoutes.tsx` (protected by `AdminAuthProvider` + `AdminRouteGuard`)

---

## 3. Customer Website Audit

- **Collection Listing Page:** `src/pages/collections/CollectionsPage.tsx` (`/collections`)
- **Collection Detail / Product Listing Page:** `src/pages/collections/CollectionDetailPage.tsx` (`/collections/:slug`)
- **Product Detail Page:** `src/pages/product/ProductPage.tsx` (`/product/:slug`)
- **Homepage:** `src/pages/home/HomePage.tsx` (also renders featured collections/products)
- **Data Fetching:** `src/services/catalogueService.ts` fetches active `categories`, active `products`, and `product_images` from Supabase.
- **Hardcoded References:** Static fallback/CMS defaults exist in `src/content/` and `src/services/contentService.ts`, while product/collection listings themselves are fetched dynamically from Supabase.

---

## 4. Admin Dashboard Audit

- **Products Management:** `src/pages/admin/AdminProductsPage.tsx` (`/admin/products`) — create, edit, toggle active/availability, manage `customisation_options`, and upload/delete product images.
- **Collections Management:** `src/pages/admin/AdminCategoriesPage.tsx` (`/admin/categories`) — create, edit, and toggle active status for `public.categories`.
- **Orders & Enquiries:** `src/pages/admin/AdminOrdersPage.tsx`, `src/pages/admin/AdminEnquiriesPage.tsx`, `src/pages/admin/AdminStudioEnquiriesPage.tsx`.

---

## 5. Database Architecture

Defined in `supabase/migrations/20261206000000_initial_schema.sql` and subsequent migrations:

- **`public.categories`**: `id` (UUID PK), `name`, `slug` (UNIQUE), `description`, `image_url`, `display_order`, `is_active`, `created_at`, `updated_at`.
- **`public.products`**: `id` (UUID PK), `category_id` (FK → `public.categories(id)`), `name`, `slug` (UNIQUE), `description`, `price` (`NUMERIC(10,2)`), `is_available`, `is_active`, `is_featured`, `customisation_options` (`JSONB`, added in `20261212000300_product_customisation_options.sql`), `created_at`, `updated_at`.
- **`public.product_images`**: `id` (UUID PK), `product_id` (FK → `public.products(id)` `ON DELETE CASCADE`), `image_url`, `alt_text`, `display_order`, `is_primary`, `created_at`, `updated_at`.
- **RLS & Grants:** `20261206000100_fix_table_grants.sql` restricts `anon` to `SELECT` on `categories`, `products`, `product_images` (active records) and `INSERT` on `enquiries`; admin writes are gated by `public.is_admin()`.

---

## 6. Existing 17-Product Catalogue (From `20261212000400_sample_catalogue_seed.sql`)

*Note: Live database UUIDs and any post-seed admin edits in Supabase could not be queried in this read-only file audit.*

1. **Crochet Flower Bouquets (`crochet-flower-bouquets`)**
   - Everlasting Rose Bouquet (`everlasting-rose-bouquet`) — ₹899
   - Blush Bloom Bouquet (`blush-bloom-bouquet`) — ₹1,199
   - Daisy Daydream Bouquet (`daisy-daydream-bouquet`) — ₹999
   - Lavender Love Bouquet (`lavender-love-bouquet`) — ₹1,299
   - Little Sunshine Bouquet (`little-sunshine-bouquet`) — ₹799
2. **Mini Flower Bouquets (`mini-flower-bouquets`)**
   - Mini Daisy Bouquet (`mini-daisy-bouquet`) — ₹399
   - Tiny Tulip Bouquet (`tiny-tulip-bouquet`) — ₹449
   - Pocket Rose Bouquet (`pocket-rose-bouquet`) — ₹499
3. **Personalised Keepsakes (`personalised-keepsakes`)**
   - Your Forever Blooms (`your-forever-blooms`) — ₹1,499
   - Name & Memory Keepsake (`name-memory-keepsake`) — ₹899
   - Personalised Gift Box (`personalised-gift-box`) — ₹1,199
4. **Crochet Charms & Keychains (`crochet-charms-keychains`)**
   - Mini Flower Keychain (`mini-flower-keychain`) — ₹199
   - Crochet Teddy Charm (`crochet-teddy-charm`) — ₹299
   - Daisy Bag Charm (`daisy-bag-charm`) — ₹249
5. **Special Occasion Gifts (`special-occasion-gifts`)**
   - Birthday Bloom Box (`birthday-bloom-box`) — ₹1,399
   - Anniversary Keepsake (`anniversary-keepsake`) — ₹1,599
   - Just Because Gift Set (`just-because-gift-set`) — ₹699

---

## 7. Existing 5-Collection Catalogue

1. `Crochet Flower Bouquets` (`crochet-flower-bouquets`) — 5 products
2. `Mini Flower Bouquets` (`mini-flower-bouquets`) — 3 products
3. `Personalised Keepsakes` (`personalised-keepsakes`) — 3 products
4. `Crochet Charms & Keychains` (`crochet-charms-keychains`) — 3 products
5. `Special Occasion Gifts` (`special-occasion-gifts`) — 3 products

---

## 8. Image Storage Architecture

- **Supabase Storage (`20261212000000_product_images_storage.sql`):** Public `product-images` bucket for admin-uploaded product photos.
- **Local Static Assets (`public/images/products/`):** Contains `.webp` images for the 17 seeded sample products plus `.png` bouquet images.
- **Studio Storage (`20261227000000_studio_designs_storage.sql`):** Private `studio-designs` bucket for customer bouquet PNGs and specification PDFs (accessed via signed URLs).

---

## 9. Enquiry & Order Dependencies

- **`public.enquiries.product_id`**: `REFERENCES public.products(id) ON DELETE SET NULL` — retiring or deleting a product does not break historical enquiries.
- **`public.order_items.product_id`**: `REFERENCES public.products(id) ON DELETE SET NULL` — `order_items` stores `product_name`, `product_slug`, `unit_price`, `quantity`, and `customisation_snapshot` so historical orders remain intact.
- **`public.orders.enquiry_id`**: `UNIQUE REFERENCES public.enquiries(id) ON DELETE RESTRICT`.

---

## 10. Custom Bouquet Studio Dependencies

- **No dependency on `public.products` or `public.categories`:** Studio uses `public/studio/` assets, `src/features/studio/utils/studioPricing.ts`, and `enquiries` (`enquiry_type = 'custom_gift_request'`).

---

## 11. Potential Risks & Recommended Restructuring Approach

- **Risks:**
  1. Hard-deleting existing products/collections that have active links or bookmarks will return 404s on `/collections/:slug` and `/product/:slug`.
  2. Deleting `product_images` rows without cleaning up `product-images` storage objects leaves orphaned files.
- **Recommended Approach:**
  1. Deactivate (`is_active = false`) or cleanly archive the 17 old products and 5 old collections rather than breaking historical references.
  2. Seed/create the 5 new collections (`Flower Bouquets`, `Keychains`, `Gift Containers`, `Single Flowers`, `Table Items`) and 25 new products (5 per collection) with verified image paths.
  3. Update any CMS/homepage featured references in `site_content` if they point to old slugs.

---

## 12. Files Likely to Require Modifications in Later Phases

- New seed/restructure SQL migration in `supabase/migrations/`
- `public/images/products/` (new product imagery)
- `site_content` CMS entries (featured collections/products if applicable)

---

## 13. Final Audit Conclusion

The existing NEK architecture cleanly separates catalogue tables from historical `enquiries`, `orders`, `order_items`, and the Custom Bouquet Studio. Restructuring into 5 collections × 5 products (25 products) can be performed safely without affecting order lifecycle management or Studio functionality.
