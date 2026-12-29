# NEK — Phase 04: New Catalogue Database Implementation Plan

**Date:** 2026-12-28  
**Status:** Planning & Inspection Only (No files modified, no SQL executed)

---

## 1. Existing Schema Findings

From `supabase/migrations/20261206000000_initial_schema.sql` and `20261212000300_product_customisation_options.sql`:

- **`public.categories`**:
  - Required (`NOT NULL`): `slug` (`UNIQUE`), `name`, `is_active` (`DEFAULT TRUE`), `display_order` (`DEFAULT 0`).
  - Optional: `description`, `banner_image_url`.
- **`public.products`**:
  - Required (`NOT NULL`): `category_id` (`REFERENCES public.categories(id) ON DELETE RESTRICT`), `slug` (`UNIQUE`), `name`, `availability` (`DEFAULT 'made_to_order'`, `CHECK IN ('in_stock', 'made_to_order', 'unavailable')`), `is_featured` (`DEFAULT FALSE`), `is_active` (`DEFAULT TRUE`), `customisation_options` (`JSONB NOT NULL DEFAULT '[]'::jsonb`).
  - Optional: `description`, `price` (`NUMERIC(10, 2) CHECK (price IS NULL OR price >= 0)`).
- **`public.product_images`**:
  - `product_id` (`ON DELETE CASCADE`), `image_url` (`NOT NULL`).
- **RLS & Visibility:**
  - Public (`anon`) `SELECT` is restricted to `is_active = TRUE` on `categories` and `products`.
  - Admin (`public.is_admin()`) has full CRUD.

---

## 2. Existing Code Files That Will Need Modification (In Later Phases)

- **No structural code changes required** for `catalogueService.ts`, `CollectionsPage.tsx`, `CollectionDetailPage.tsx`, `ProductPage.tsx`, `AdminProductsPage.tsx`, or `AdminCategoriesPage.tsx` — they already fetch active `categories` and `products` dynamically from Supabase.
- **Later content/asset updates:**
  - New SQL migration(s) in `supabase/migrations/` to seed the 5 new categories and (once approved) the 25 new products.
  - Product imagery in `public/images/products/` or `product-images` Supabase Storage bucket.
  - `site_content` CMS entries if any featured slugs/titles reference old collections.

---

## 3. Proposed New Category Records

| `name`          | `slug`            | `display_order` | `is_active` |
| --------------- | ----------------- | --------------- | ----------- |
| Flower Bouquets | `flower-bouquets` | 1               | `TRUE`      |
| Keychains       | `keychains`       | 2               | `TRUE`      |
| Gift Containers | `gift-containers` | 3               | `TRUE`      |
| Single Flowers  | `single-flowers`  | 4               | `TRUE`      |
| Table Items     | `table-items`     | 5               | `TRUE`      |

---

## 4. Safe Strategy for Handling Old Categories and Products

- **Do not delete** old `categories`, `products`, or `product_images` rows (and do not delete `product-images` Storage objects).
- Instead, **deactivate** the 5 old collections (`crochet-flower-bouquets`, `mini-flower-bouquets`, `personalised-keepsakes`, `crochet-charms-keychains`, `special-occasion-gifts`) and their 17 old products by setting `is_active = FALSE`.
- **Why:** Public pages only query `is_active = TRUE`, while `enquiries` and `order_items` retain their historical references and snapshots intact.

---

## 5. Required Product Fields & Missing Information

Before inserting the 25 new products:

- **Already known:** `name`, `slug` (can be derived from `name`), `category_id` (via new category `slug`), `is_active = TRUE`, `availability = 'made_to_order'`.
- **Missing / Awaiting approval:**
  1. Final `price` for each of the 25 products (nullable in DB, but required for customer display).
  2. Final `description` for each product.
  3. Product images (`product_images.image_url`) and `is_featured` flags.
  4. Any `customisation_options` per product.

---

## 6. Proposed Migration SQL Structure

```sql
-- 1. Upsert the 5 new collections idempotently
INSERT INTO public.categories (slug, name, display_order, is_active)
VALUES
  ('flower-bouquets', 'Flower Bouquets', 1, TRUE),
  ('keychains', 'Keychains', 2, TRUE),
  ('gift-containers', 'Gift Containers', 3, TRUE),
  ('single-flowers', 'Single Flowers', 4, TRUE),
  ('table-items', 'Table Items', 5, TRUE)
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order,
  is_active = TRUE;

-- 2. (When approved to switch over) Deactivate old collections & products
-- UPDATE public.products SET is_active = FALSE WHERE category_id IN (...);
-- UPDATE public.categories SET is_active = FALSE WHERE slug IN (...);
```

---

## 7. Risks and Precautions

- **Premature deactivation:** Deactivating old collections before the 25 new products are ready will leave the public storefront empty. Keep old collections active until new products + images are ready, or activate/deactivate in the same cutover migration.
- **Duplicate slugs:** Use `ON CONFLICT (slug) DO UPDATE` for idempotency.
- **Studio isolation:** `public/studio/` and `studio-designs` are completely unaffected.

---

## 8. Exact Next Implementation Steps

1. Review and approve this plan.
2. Provide/approve final prices, descriptions, and images for the 25 products.
3. Create and execute the category + product seed migration (and deactivate the 5 old collections + 17 old products at cutover).
