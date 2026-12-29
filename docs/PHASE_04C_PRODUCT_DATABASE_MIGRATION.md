# NEK — Phase 04C: Product Database Migration

**Migration File:** `supabase/migrations/20261228000200_seed_new_catalogue_products.sql`  
**Status:** Prepared (Not executed)

---

## 1. Summary

- Inserts all **25 approved products** (5 per collection) into `public.products`.
- Resolves `category_id` dynamically from the 5 Phase 04A category slugs (`flower-bouquets`, `keychains`, `gift-containers`, `single-flowers`, `table-items`) and fails safely if any category is missing.
- Preflight check verifies none of the 25 expected product slugs already exist in `public.products`, failing safely with a clear error listing any conflicting slugs.
- Keeps `ON CONFLICT (slug) DO NOTHING` as an additional safety measure so existing/edited product records are never overwritten.
- Sets `availability = 'made_to_order'`, `is_featured = FALSE`, `is_active = FALSE`, and `customisation_options = '[]'::jsonb`.

---

## 2. Category Mapping & 25 Products

| Collection (`slug`) | Product Name | Product Slug | Price (INR) |
|---|---|---|---|
| Flower Bouquets (`flower-bouquets`) | Everlasting Rose Bouquet | `everlasting-rose-bouquet` | 899 |
| Flower Bouquets (`flower-bouquets`) | Blush Bloom Bouquet | `blush-bloom-bouquet` | 1199 |
| Flower Bouquets (`flower-bouquets`) | Daisy Daydream | `daisy-daydream` | 999 |
| Flower Bouquets (`flower-bouquets`) | Lavender Love | `lavender-love` | 1299 |
| Flower Bouquets (`flower-bouquets`) | Little Sunshine Bouquet | `little-sunshine-bouquet` | 799 |
| Keychains (`keychains`) | Daisy Charm | `daisy-charm` | 199 |
| Keychains (`keychains`) | Sunshine Charm | `sunshine-charm` | 249 |
| Keychains (`keychains`) | Tulip Love | `tulip-love` | 229 |
| Keychains (`keychains`) | Teddy Hug | `teddy-hug` | 299 |
| Keychains (`keychains`) | Berry Bliss | `berry-bliss` | 199 |
| Gift Containers (`gift-containers`) | Bloom Box | `bloom-box` | 899 |
| Gift Containers (`gift-containers`) | Love Basket | `love-basket` | 1299 |
| Gift Containers (`gift-containers`) | Sunshine Bucket | `sunshine-bucket` | 799 |
| Gift Containers (`gift-containers`) | Forever Gift Crate | `forever-gift-crate` | 1499 |
| Gift Containers (`gift-containers`) | Mini Celebration Box | `mini-celebration-box` | 599 |
| Single Flowers (`single-flowers`) | Forever Rose | `forever-rose` | 299 |
| Single Flowers (`single-flowers`) | Sunny Bloom | `sunny-bloom` | 349 |
| Single Flowers (`single-flowers`) | Pink Tulip | `pink-tulip` | 299 |
| Single Flowers (`single-flowers`) | Little Daisy | `little-daisy` | 249 |
| Single Flowers (`single-flowers`) | Lavender Grace | `lavender-grace` | 299 |
| Table Items (`table-items`) | Bloom Vase | `bloom-vase` | 999 |
| Table Items (`table-items`) | Daisy Coasters | `daisy-coasters` | 499 |
| Table Items (`table-items`) | Tiny Garden | `tiny-garden` | 399 |
| Table Items (`table-items`) | Floral Runner | `floral-runner` | 1499 |
| Table Items (`table-items`) | Petal Glow | `petal-glow` | 599 |

---

## 3. Verification SQL Queries

Run these read-only queries in the Supabase SQL Editor after executing `20261228000200_seed_new_catalogue_products.sql`:

```sql
-- 1. Collection-wise product count & inactive category check (Expected: 5 per collection, 25 total, all inactive)
SELECT c.slug AS category_slug,
       c.is_active AS category_active,
       COUNT(p.id) AS product_count,
       COUNT(p.id) FILTER (WHERE p.is_active = FALSE) AS inactive_products
FROM public.categories c
LEFT JOIN public.products p ON p.category_id = c.id
WHERE c.slug IN (
  'flower-bouquets',
  'keychains',
  'gift-containers',
  'single-flowers',
  'table-items'
)
GROUP BY c.slug, c.is_active, c.display_order
ORDER BY c.display_order ASC;

-- 2. Verify total count of new products (Expected: 25)
SELECT COUNT(*) AS new_product_count
FROM public.products
WHERE slug IN (
  'everlasting-rose-bouquet', 'blush-bloom-bouquet', 'daisy-daydream', 'lavender-love', 'little-sunshine-bouquet',
  'daisy-charm', 'sunshine-charm', 'tulip-love', 'teddy-hug', 'berry-bliss',
  'bloom-box', 'love-basket', 'sunshine-bucket', 'forever-gift-crate', 'mini-celebration-box',
  'forever-rose', 'sunny-bloom', 'pink-tulip', 'little-daisy', 'lavender-grace',
  'bloom-vase', 'daisy-coasters', 'tiny-garden', 'floral-runner', 'petal-glow'
);

-- 3. Verify all 25 products' category mappings, prices, availability, featured, and active status
SELECT c.slug AS category_slug,
       p.slug,
       p.name,
       p.price,
       p.availability,
       p.is_featured,
       p.is_active
FROM public.products p
JOIN public.categories c ON c.id = p.category_id
WHERE c.slug IN (
  'flower-bouquets',
  'keychains',
  'gift-containers',
  'single-flowers',
  'table-items'
)
ORDER BY c.display_order ASC, p.created_at ASC;
```

---

## 4. Execution Instructions & Safety Considerations

1. Open Supabase Dashboard → **SQL Editor**.
2. Paste `supabase/migrations/20261228000200_seed_new_catalogue_products.sql` and click **Run**.
3. Run the verification queries above to confirm 25 inactive products (5 per new collection).
4. Existing old categories, old products, `product_images`, orders, and enquiries remain completely untouched.
