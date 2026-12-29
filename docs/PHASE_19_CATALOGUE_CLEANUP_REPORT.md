# NEK – Phase 19: Production Catalogue Cleanup Report

**Date:** 2026-12-12  
**Status:** Audit & Backup Complete (No records modified or deleted)

---

## 1. Current Catalogue Summary

- **Categories (`public.categories`):** 2 active records (`TEST`, `TESTC2`)
- **Products (`public.products`):** 3 active records (`TESTCPRODUCT1`, `TEST1`, `T3`)
- **Product Images (`public.product_images`):** 3 records

---

## 2. Verified Test Collections

1. **TEST** (`id: eb759770-d0e6-4ddc-a68f-7f136c87ec99`, `slug: test`, `is_active: true`)
2. **TESTC2** (`id: bf7051b9-a4df-4108-8209-1a9691920a39`, `slug: testc2`, `is_active: true`)

## 3. Verified Test Products

1. **TESTCPRODUCT1** (`id: f71f07b4-6b24-46f5-8821-69efe4fc276f`, `slug: testcproduct1`, `category: TEST`, `price: 12112`, `availability: made_to_order`)
2. **TEST1** (`id: cda3bc20-0d39-405a-abae-20c39c2f329d`, `slug: test1`, `category: TEST`, `price: 1212`, `availability: made_to_order`)
3. **T3** (`id: a9b2e8ca-a1e5-4e22-8882-850e32fb2f9b`, `slug: t3`, `category: TESTC2`, `price: 1212`, `availability: in_stock`, `customisation_options: [blue, rerd]`)

---

## 4. Product-to-Category Relationships

- `TESTCPRODUCT1` → `TEST` (`eb759770-d0e6-4ddc-a68f-7f136c87ec99`)
- `TEST1` → `TEST` (`eb759770-d0e6-4ddc-a68f-7f136c87ec99`)
- `T3` → `TESTC2` (`bf7051b9-a4df-4108-8209-1a9691920a39`)
- No other products reference `TEST` or `TESTC2`.

## 5. Product Image & Storage Dependencies

- 3 `product_images` rows exist, linked to the 3 test products above (with `ON DELETE CASCADE` on `product_id`).
- Storage objects in `product-images/products/{product_id}/...` should be cleaned up before or alongside product deletion.

## 6. Existing Enquiries Referencing Test Products

- **RLS Limitation:** Anonymous/publishable key queries cannot `SELECT` `public.enquiries` (by design).
- Note: `enquiries.product_id` uses `ON DELETE SET NULL`, so deleting a product will not delete historical enquiries.

---

## 7. Backup File Locations

- [categories.json](file:///d:/MERN/PROJECTS/development/NEK/docs/backups/catalogue-cleanup/2026-12-12T23-27/categories.json)
- [products.json](file:///d:/MERN/PROJECTS/development/NEK/docs/backups/catalogue-cleanup/2026-12-12T23-27/products.json)
- [product_images.json](file:///d:/MERN/PROJECTS/development/NEK/docs/backups/catalogue-cleanup/2026-12-12T23-27/product_images.json)

---

## 8. Exact Records Proposed for Deletion (Pending Approval)

1. Delete Storage objects & `products` rows for: `TESTCPRODUCT1`, `TEST1`, `T3`.
2. Delete `categories` rows for: `TEST`, `TESTC2`.

## 9. Records That Must Be Preserved

- All `profiles`, `enquiries`, `site_content`, and `business_settings` records.

---

## 10. Suggested Production Catalogue Structure (Not Created Yet)

- **Crochet Flower Bouquets**
- **Mini Flower Bouquets**
- **Personalised Keepsakes**
- **Crochet Charms & Keychains**
- **Special Occasion Gifts**
