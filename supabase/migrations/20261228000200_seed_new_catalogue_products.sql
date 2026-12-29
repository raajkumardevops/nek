-- NEK Phase 04C: Seed the new 25-product catalogue.
-- Three existing Flower Bouquets are reused. Their ONLY changed column is category_id.
-- The remaining 22 products are inserted inactive under their new inactive categories.
-- Review this migration before execution. This file has not been executed.

BEGIN;

DO $preflight$
DECLARE
  missing_categories TEXT;
  invalid_reused_products TEXT;
  conflicting_new_products TEXT;
BEGIN
  SELECT string_agg(expected.slug, ', ' ORDER BY expected.slug)
    INTO missing_categories
  FROM (VALUES
    ('flower-bouquets'),
    ('keychains'),
    ('gift-containers'),
    ('single-flowers'),
    ('table-items')
  ) AS expected(slug)
  LEFT JOIN public.categories c ON c.slug = expected.slug
  WHERE c.id IS NULL;

  IF missing_categories IS NOT NULL THEN
    RAISE EXCEPTION 'Cannot seed catalogue: missing category slug(s): %', missing_categories;
  END IF;

  -- Confirm the three known records are still the expected products in the old category.
  -- This prevents silently changing an unexpected record.
  SELECT string_agg(expected.slug, ', ' ORDER BY expected.slug)
    INTO invalid_reused_products
  FROM (VALUES
    ('everlasting-rose-bouquet', 'Everlasting Rose Bouquet', 899.00::numeric),
    ('blush-bloom-bouquet', 'Blush Bloom Bouquet', 1199.00::numeric),
    ('little-sunshine-bouquet', 'Little Sunshine Bouquet', 799.00::numeric)
  ) AS expected(slug, name, price)
  LEFT JOIN public.products p ON p.slug = expected.slug
  LEFT JOIN public.categories old_category ON old_category.slug = 'crochet-flower-bouquets'
  WHERE p.id IS NULL
     OR p.name IS DISTINCT FROM expected.name
     OR p.price IS DISTINCT FROM expected.price
     OR p.category_id IS DISTINCT FROM old_category.id;

  IF invalid_reused_products IS NOT NULL THEN
    RAISE EXCEPTION
      'Cannot reuse existing products: expected records are missing or differ from the reviewed state: %',
      invalid_reused_products;
  END IF;

  -- The 22 products below must not already exist. Stop rather than silently skip them.
  SELECT string_agg(expected.slug, ', ' ORDER BY expected.slug)
    INTO conflicting_new_products
  FROM (VALUES
    ('daisy-daydream'),
    ('lavender-love'),
    ('daisy-charm'),
    ('sunshine-charm'),
    ('tulip-love'),
    ('teddy-hug'),
    ('berry-bliss'),
    ('bloom-box'),
    ('love-basket'),
    ('sunshine-bucket'),
    ('forever-gift-crate'),
    ('mini-celebration-box'),
    ('forever-rose'),
    ('sunny-bloom'),
    ('pink-tulip'),
    ('little-daisy'),
    ('lavender-grace'),
    ('bloom-vase'),
    ('daisy-coasters'),
    ('tiny-garden'),
    ('floral-runner'),
    ('petal-glow')
  ) AS expected(slug)
  JOIN public.products p ON p.slug = expected.slug;

  IF conflicting_new_products IS NOT NULL THEN
    RAISE EXCEPTION 'Cannot seed catalogue: new product slug(s) already exist: %', conflicting_new_products;
  END IF;
END;
$preflight$;

-- Reuse the three existing products. Do not update name, slug, description, price,
-- availability, is_featured, is_active, customisation_options, timestamps, or images.
UPDATE public.products
SET category_id = (SELECT id FROM public.categories WHERE slug = 'flower-bouquets')
WHERE slug IN (
  'everlasting-rose-bouquet',
  'blush-bloom-bouquet',
  'little-sunshine-bouquet'
);

-- Insert the remaining 22 products. All are initially inactive and made to order.
INSERT INTO public.products (
  category_id,
  slug,
  name,
  description,
  price,
  availability,
  is_featured,
  is_active,
  customisation_options
)
VALUES
  -- Flower Bouquets (the other two products; three existing products are reused above)
  ((SELECT id FROM public.categories WHERE slug = 'flower-bouquets'), 'daisy-daydream', 'Daisy Daydream', 'A cheerful handmade daisy bouquet with delicate petals and bright centres, bringing a little happiness to every occasion.', 999.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'flower-bouquets'), 'lavender-love', 'Lavender Love', 'A graceful purple crochet flower bouquet with a soft, elegant look, perfect for thoughtful and memorable gifts.', 1299.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),

  -- Keychains
  ((SELECT id FROM public.categories WHERE slug = 'keychains'), 'daisy-charm', 'Daisy Charm', 'A cute handmade crochet daisy keychain with white petals and a cheerful yellow centre.', 199.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'keychains'), 'sunshine-charm', 'Sunshine Charm', 'A miniature crochet sunflower charm that adds a bright and playful touch to your everyday essentials.', 249.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'keychains'), 'tulip-love', 'Tulip Love', 'A sweet pink crochet tulip keychain, carefully handmade for flower lovers.', 229.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'keychains'), 'teddy-hug', 'Teddy Hug', 'An adorable miniature crochet teddy bear charm, perfect for carrying a little cuteness everywhere.', 299.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'keychains'), 'berry-bliss', 'Berry Bliss', 'A delightful crochet strawberry keychain with a playful handmade finish.', 199.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),

  -- Gift Containers
  ((SELECT id FROM public.categories WHERE slug = 'gift-containers'), 'bloom-box', 'Bloom Box', 'A beautiful mini crochet flower arrangement presented in a premium gift box with a satin ribbon and gift tag.', 899.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'gift-containers'), 'love-basket', 'Love Basket', 'A thoughtful gift basket featuring mini crochet flowers, an adorable teddy and a greeting card.', 1299.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'gift-containers'), 'sunshine-bucket', 'Sunshine Bucket', 'A cheerful arrangement of crochet flowers presented in a decorative mini bucket with a ribbon and personalised tag.', 799.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'gift-containers'), 'forever-gift-crate', 'Forever Gift Crate', 'A memorable gifting combination featuring a mini crochet bouquet, handmade keychain and greeting card in a decorative crate.', 1499.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'gift-containers'), 'mini-celebration-box', 'Mini Celebration Box', 'A compact little surprise featuring a crochet flower, mini charm and greeting card in a decorative gift box.', 599.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),

  -- Single Flowers
  ((SELECT id FROM public.categories WHERE slug = 'single-flowers'), 'forever-rose', 'Forever Rose', 'A beautifully handmade red crochet rose with a green stem, offering a timeless flower that never fades.', 299.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'single-flowers'), 'sunny-bloom', 'Sunny Bloom', 'A cheerful yellow crochet sunflower, handmade to bring warmth and happiness to any space.', 349.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'single-flowers'), 'pink-tulip', 'Pink Tulip', 'A delicate pink crochet tulip with a green stem, perfect for simple and thoughtful gifting.', 299.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'single-flowers'), 'little-daisy', 'Little Daisy', 'A sweet white crochet daisy with a sunny yellow centre, bringing a fresh floral touch to everyday spaces.', 249.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'single-flowers'), 'lavender-grace', 'Lavender Grace', 'A graceful purple crochet lavender stem, designed for those who love elegant handmade details.', 299.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),

  -- Table Items
  ((SELECT id FROM public.categories WHERE slug = 'table-items'), 'bloom-vase', 'Bloom Vase', 'A decorative vase arrangement featuring handmade crochet flowers, bringing a lasting floral touch to your home.', 999.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'table-items'), 'daisy-coasters', 'Daisy Coasters', 'A charming handmade crochet coaster set inspired by daisies, adding a playful floral detail to your table.', 499.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'table-items'), 'tiny-garden', 'Tiny Garden', 'A miniature crochet flower pot designed to bring a little handmade greenery and colour to your desk or shelf.', 399.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'table-items'), 'floral-runner', 'Floral Runner', 'A decorative handmade crochet table runner that adds a warm and elegant touch to your dining space.', 1499.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb),
  ((SELECT id FROM public.categories WHERE slug = 'table-items'), 'petal-glow', 'Petal Glow', 'A decorative crochet floral candle-holder cover designed to create a cosy display with a battery-operated LED candle.', 599.00, 'made_to_order', FALSE, FALSE, '[]'::jsonb);

-- Post-insert integrity checks. Any failure rolls the entire transaction back.
DO $verification$
DECLARE
  wrong_category_products TEXT;
  incorrect_counts TEXT;
BEGIN
  SELECT string_agg(p.slug, ', ' ORDER BY p.slug)
    INTO wrong_category_products
  FROM public.products p
  JOIN public.categories expected_category
    ON expected_category.slug = CASE
      WHEN p.slug IN ('everlasting-rose-bouquet', 'blush-bloom-bouquet', 'daisy-daydream', 'lavender-love', 'little-sunshine-bouquet') THEN 'flower-bouquets'
      WHEN p.slug IN ('daisy-charm', 'sunshine-charm', 'tulip-love', 'teddy-hug', 'berry-bliss') THEN 'keychains'
      WHEN p.slug IN ('bloom-box', 'love-basket', 'sunshine-bucket', 'forever-gift-crate', 'mini-celebration-box') THEN 'gift-containers'
      WHEN p.slug IN ('forever-rose', 'sunny-bloom', 'pink-tulip', 'little-daisy', 'lavender-grace') THEN 'single-flowers'
      WHEN p.slug IN ('bloom-vase', 'daisy-coasters', 'tiny-garden', 'floral-runner', 'petal-glow') THEN 'table-items'
    END
  WHERE p.slug IN (
    'everlasting-rose-bouquet', 'blush-bloom-bouquet', 'daisy-daydream', 'lavender-love', 'little-sunshine-bouquet',
    'daisy-charm', 'sunshine-charm', 'tulip-love', 'teddy-hug', 'berry-bliss',
    'bloom-box', 'love-basket', 'sunshine-bucket', 'forever-gift-crate', 'mini-celebration-box',
    'forever-rose', 'sunny-bloom', 'pink-tulip', 'little-daisy', 'lavender-grace',
    'bloom-vase', 'daisy-coasters', 'tiny-garden', 'floral-runner', 'petal-glow'
  )
  AND p.category_id IS DISTINCT FROM expected_category.id;

  IF wrong_category_products IS NOT NULL THEN
    RAISE EXCEPTION 'Catalogue verification failed; product(s) assigned to the wrong category: %', wrong_category_products;
  END IF;

  SELECT string_agg(c.slug || '=' || counts.product_count::text, ', ' ORDER BY c.display_order)
    INTO incorrect_counts
  FROM public.categories c
  CROSS JOIN LATERAL (
    SELECT count(*) AS product_count
    FROM public.products p
    WHERE p.category_id = c.id
      AND p.slug IN (
        'everlasting-rose-bouquet', 'blush-bloom-bouquet', 'daisy-daydream', 'lavender-love', 'little-sunshine-bouquet',
        'daisy-charm', 'sunshine-charm', 'tulip-love', 'teddy-hug', 'berry-bliss',
        'bloom-box', 'love-basket', 'sunshine-bucket', 'forever-gift-crate', 'mini-celebration-box',
        'forever-rose', 'sunny-bloom', 'pink-tulip', 'little-daisy', 'lavender-grace',
        'bloom-vase', 'daisy-coasters', 'tiny-garden', 'floral-runner', 'petal-glow'
      )
  ) counts
  WHERE c.slug IN ('flower-bouquets', 'keychains', 'gift-containers', 'single-flowers', 'table-items')
    AND counts.product_count <> 5;

  IF incorrect_counts IS NOT NULL THEN
    RAISE EXCEPTION 'Catalogue verification failed; expected 5 products per collection. Actual counts: %', incorrect_counts;
  END IF;
END;
$verification$;

COMMIT;

-- After execution, run the separate read-only verification query in the phase documentation.
