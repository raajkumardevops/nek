# NEK – Phase 21: Sample Catalogue Creation

> **SAMPLE DATA NOTICE:** All prices, descriptions, availability, and product details in this phase are **fictional sample content** for development, visual testing, and enquiry-flow testing. Review and replace with confirmed commercial data before launch.

---

## 1. Seed Migration
- [supabase/migrations/20261212000400_sample_catalogue_seed.sql](file:///d:/MERN/PROJECTS/development/NEK/supabase/migrations/20261212000400_sample_catalogue_seed.sql) (idempotent via `ON CONFLICT (slug) DO NOTHING`).

## 2. Sample Collections (5)
1. `crochet-flower-bouquets` — Crochet Flower Bouquets
2. `mini-flower-bouquets` — Mini Flower Bouquets
3. `personalised-keepsakes` — Personalised Keepsakes
4. `crochet-charms-keychains` — Crochet Charms & Keychains
5. `special-occasion-gifts` — Special Occasion Gifts

## 3. Sample Products (17)
- **Crochet Flower Bouquets:** Everlasting Rose Bouquet (₹899, `in_stock`), Blush Bloom Bouquet (₹1,199, `made_to_order`), Daisy Daydream Bouquet (₹999, `in_stock`), Lavender Love Bouquet (₹1,299, `made_to_order`), Little Sunshine Bouquet (₹799, `in_stock`)
- **Mini Flower Bouquets:** Mini Daisy Bouquet (₹399, `in_stock`), Tiny Tulip Bouquet (₹449, `in_stock`), Pocket Rose Bouquet (₹499, `made_to_order`)
- **Personalised Keepsakes:** Your Forever Blooms (₹1,499, `made_to_order`), Name & Memory Keepsake (₹899, `made_to_order`), Personalised Gift Box (₹1,199, `in_stock`)
- **Crochet Charms & Keychains:** Mini Flower Keychain (₹199, `in_stock`), Crochet Teddy Charm (₹299, `in_stock`), Daisy Bag Charm (₹249, `made_to_order`)
- **Special Occasion Gifts:** Birthday Bloom Box (₹1,499, `in_stock`), Anniversary Keepsake (₹1,799, `made_to_order`), Just Because Gift Set (₹999, `in_stock`)

## 4. Image Status & Preservation
- **Images:** No fake or unrelated photos uploaded; products without images render the botanical typographic placeholder.
- **Preservation:** Existing enquiries, profiles, settings, and CMS content are untouched.
