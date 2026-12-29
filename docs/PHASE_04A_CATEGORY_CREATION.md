# NEK — Phase 04A: Category Creation Migration

**Migration File:** `supabase/migrations/20261228000100_create_new_catalogue_categories.sql`  
**Status:** Prepared (Not executed)

---

## 1. Complete SQL Migration

```sql
-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 04A: Create New Catalogue Categories (Inactive Until Cutover)
-- ============================================================================

INSERT INTO public.categories (slug, name, display_order, is_active)
VALUES
  ('flower-bouquets', 'Flower Bouquets', 1, FALSE),
  ('keychains', 'Keychains', 2, FALSE),
  ('gift-containers', 'Gift Containers', 3, FALSE),
  ('single-flowers', 'Single Flowers', 4, FALSE),
  ('table-items', 'Table Items', 5, FALSE)
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  display_order = EXCLUDED.display_order;
```

---

## 2. Category Records & Expected Results

| Name | Slug | Display Order | `is_active` |
|---|---|---|---|
| Flower Bouquets | `flower-bouquets` | 1 | `FALSE` |
| Keychains | `keychains` | 2 | `FALSE` |
| Gift Containers | `gift-containers` | 3 | `FALSE` |
| Single Flowers | `single-flowers` | 4 | `FALSE` |
| Table Items | `table-items` | 5 | `FALSE` |

---

## 3. Verification SQL Queries

Run these read-only queries in the Supabase SQL Editor after executing the migration:

```sql
-- 1. Verify the 5 new categories exist with exact names, display_order, and is_active = FALSE
SELECT slug, name, display_order, is_active
FROM public.categories
WHERE slug IN (
  'flower-bouquets',
  'keychains',
  'gift-containers',
  'single-flowers',
  'table-items'
)
ORDER BY display_order ASC;

-- 2. Verify existing categories and products remain unchanged
SELECT COUNT(*) AS total_categories,
       COUNT(*) FILTER (WHERE is_active = TRUE) AS active_categories
FROM public.categories;

SELECT COUNT(*) AS total_products,
       COUNT(*) FILTER (WHERE is_active = TRUE) AS active_products
FROM public.products;
```

---

## 4. Safety Checks

- Uses `ON CONFLICT (slug) DO UPDATE` — safe to re-run without creating duplicates.
- Sets `is_active = FALSE` on initial `INSERT` so new categories are hidden from the public storefront until products are ready, while `ON CONFLICT DO UPDATE` only updates `name` and `display_order` so any later activation (`is_active = TRUE`) is preserved if the migration is re-run.
- Does not modify existing categories, products, `product_images`, RLS policies, or frontend code.

---

## 5. Manual Execution Instructions

1. Open the Supabase Dashboard → **SQL Editor**.
2. Paste the contents of `supabase/migrations/20261228000100_create_new_catalogue_categories.sql`.
3. Click **Run**.
4. Run the verification queries above to confirm 5 new inactive categories were created and existing records remain intact.
