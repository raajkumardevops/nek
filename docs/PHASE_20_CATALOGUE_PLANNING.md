# NEK – Phase 20: Real Product Catalogue Planning

**Status:** Planning & Documentation Only (No database or UI changes made)

---

## 1. Proposed Collection Structure

1. **Crochet Flower Bouquets** (`crochet-flower-bouquets`)
2. **Mini Flower Bouquets** (`mini-flower-bouquets`)
3. **Personalised Keepsakes** (`personalised-keepsakes`)
4. **Crochet Charms & Keychains** (`crochet-charms-keychains`)
5. **Special Occasion Gifts** (`special-occasion-gifts`)

---

## 2. Proposed Product Ideas (Suggestions Only)

### Crochet Flower Bouquets
- Everlasting Rose Bouquet (`everlasting-rose-bouquet`)
- Blush Bloom Bouquet (`blush-bloom-bouquet`)
- Daisy Daydream Bouquet (`daisy-daydream-bouquet`)
- Lavender Love Bouquet (`lavender-love-bouquet`)
- Little Sunshine Bouquet (`little-sunshine-bouquet`)

### Mini Flower Bouquets
- Mini Daisy Bouquet (`mini-daisy-bouquet`)
- Tiny Tulip Bouquet (`tiny-tulip-bouquet`)
- Pocket Rose Bouquet (`pocket-rose-bouquet`)

### Personalised Keepsakes
- Your Forever Blooms (`your-forever-blooms`)
- Name & Memory Keepsake (`name-memory-keepsake`)
- Personalised Gift Box (`personalised-gift-box`)

### Crochet Charms & Keychains
- Mini Flower Keychain (`mini-flower-keychain`)
- Crochet Teddy Charm (`crochet-teddy-charm`)
- Daisy Bag Charm (`daisy-bag-charm`)

### Special Occasion Gifts
- Birthday Bloom Box (`birthday-bloom-box`)
- Anniversary Keepsake (`anniversary-keepsake`)
- Just Because Gift Set (`just-because-gift-set`)

---

## 3. Product Information Template

```text
Product Name:       [Customer-facing name]
Collection:         [One of the 5 collections above]
Slug:               [lowercase-hyphenated-slug]
Short Description:  [1–2 concise sentences for product cards]
Full Description:   [Detailed description for /product/:slug]
Actual Price:       [PENDING BUSINESS OWNER CONFIRMATION]
Availability:       [in_stock | made_to_order | unavailable]
Featured Status:    [true | false]
Product Images:     [PENDING REAL PHOTOGRAPHY]
Customisation:      [Configured per product type]
SEO Title:          [Product Name | NEK – Never Ending Keepsake]
SEO Description:    [140–160 char summary]
```

---

## 4. Customisation Recommendations by Product Type

- **Bouquets & Mini Bouquets:** `Flower Colour` (Select, Required), `Bouquet Size` (Select, Required for full bouquets), `Ribbon Colour` (Select, Optional), `Personalised Message` (Textarea, Optional).
- **Personalised Keepsakes & Gift Sets:** `Personalised Name` (Text, Optional/Required), `Personalised Message` (Textarea, Optional), `Special Instructions` (Textarea, Optional).
- **Charms & Keychains:** `Flower Colour` (Select, Optional), `Special Instructions` (Textarea, Optional).

---

## 5. Slug Conventions

- Lowercase alphanumeric words separated by single hyphens (e.g., `everlasting-rose-bouquet`).
- No spaces, underscores, or test prefixes (`test`, `t3`).

## 6. SEO Content Requirements

- **SEO Title:** `<Product Name> | NEK – Never Ending Keepsake` (under 60 characters where possible).
- **SEO Description:** Clear, natural summary of the handmade gift (140–160 characters).

## 7. Product Image Requirements

- Transparent PNGs (`object-contain`) or clean natural-daylight photography.
- Formats: `JPG`, `PNG`, `WebP` (max `5 MB` per image) uploaded to `product-images` Storage bucket.

## 8. Database Schema Compatibility

- Existing `public.categories`, `public.products` (including `customisation_options JSONB`), and `public.product_images` tables support all planned collections, products, pricing, availability, featured flags, images, and customisation options.
- *Optional future enhancement:* `products` does not currently have dedicated `seo_title` / `seo_description` columns (currently derived from `name` and `description`).

## 9. Pending Business-Owner Decisions & Pre-Publish Checklist

- [ ] Confirm final collection list and product names.
- [ ] Confirm actual prices for each product.
- [ ] Supply/upload real product photography.
- [ ] Confirm customisation options & choices per product.
- [ ] Confirm `VITE_WHATSAPP_NUMBER` / `business_settings.contact_info.whatsappNumber`.
