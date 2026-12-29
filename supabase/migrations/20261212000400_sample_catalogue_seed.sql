-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 21: Sample Catalogue Seed (Fictional Sample Data for Testing)
-- NOTE: Review and replace with confirmed commercial inventory before launch.
-- ============================================================================

-- 1. Seed 5 Sample Collections (idempotent)
INSERT INTO public.categories (slug, name, description, is_active, display_order)
VALUES
  ('crochet-flower-bouquets', 'Crochet Flower Bouquets', 'Handcrafted crochet bouquets designed to stay blooming for years.', TRUE, 1),
  ('mini-flower-bouquets', 'Mini Flower Bouquets', 'Petite handmade crochet bouquets for sweet, everyday gifting.', TRUE, 2),
  ('personalised-keepsakes', 'Personalised Keepsakes', 'Customisable keepsakes crafted to hold names, dates, and heartfelt messages.', TRUE, 3),
  ('crochet-charms-keychains', 'Crochet Charms & Keychains', 'Delicate handmade floral charms and keychains for daily keepsakes.', TRUE, 4),
  ('special-occasion-gifts', 'Special Occasion Gifts', 'Thoughtful handmade gift sets curated for birthdays, anniversaries, and celebrations.', TRUE, 5)
ON CONFLICT (slug) DO NOTHING;

-- 2. Seed 17 Sample Products (idempotent)
INSERT INTO public.products (category_id, slug, name, description, price, availability, is_featured, is_active, customisation_options)
VALUES
  -- Crochet Flower Bouquets
  (
    (SELECT id FROM public.categories WHERE slug = 'crochet-flower-bouquets'),
    'everlasting-rose-bouquet',
    'Everlasting Rose Bouquet',
    'Classic handcrafted crochet roses arranged to turn special moments into timeless keepsakes.',
    899,
    'in_stock',
    TRUE,
    TRUE,
    '[{"id":"opt_flower_colour","label":"Flower Colour","type":"select","options":["Red","Blush Pink","Ivory","Lavender","White"],"required":true},{"id":"opt_ribbon_colour","label":"Ribbon Colour","type":"select","options":["White","Blush Pink","Cream","Sage Green"],"required":false},{"id":"opt_bouquet_size","label":"Bouquet Size","type":"select","options":["Small","Medium","Large"],"required":true}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'crochet-flower-bouquets'),
    'blush-bloom-bouquet',
    'Blush Bloom Bouquet',
    'Soft pastel pink crochet blooms wrapped with gentle botanical elegance.',
    1199,
    'made_to_order',
    TRUE,
    TRUE,
    '[{"id":"opt_flower_colour","label":"Flower Colour","type":"select","options":["Blush Pink","Ivory","White"],"required":true},{"id":"opt_ribbon_colour","label":"Ribbon Colour","type":"select","options":["White","Blush Pink","Cream","Sage Green"],"required":false},{"id":"opt_bouquet_size","label":"Bouquet Size","type":"select","options":["Small","Medium","Large"],"required":true}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'crochet-flower-bouquets'),
    'daisy-daydream-bouquet',
    'Daisy Daydream Bouquet',
    'Cheerful handmade crochet daisies crafted for warm, memorable gifting.',
    999,
    'in_stock',
    TRUE,
    TRUE,
    '[{"id":"opt_flower_colour","label":"Flower Colour","type":"select","options":["White","Yellow","Blush Pink"],"required":true},{"id":"opt_ribbon_colour","label":"Ribbon Colour","type":"select","options":["White","Cream","Sage Green"],"required":false},{"id":"opt_bouquet_size","label":"Bouquet Size","type":"select","options":["Small","Medium","Large"],"required":true}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'crochet-flower-bouquets'),
    'lavender-love-bouquet',
    'Lavender Love Bouquet',
    'Calm lavender crochet stems arranged into a romantic, lasting keepsake.',
    1299,
    'made_to_order',
    TRUE,
    TRUE,
    '[{"id":"opt_flower_colour","label":"Flower Colour","type":"select","options":["Lavender","Ivory","White"],"required":true},{"id":"opt_ribbon_colour","label":"Ribbon Colour","type":"select","options":["White","Cream","Sage Green"],"required":false},{"id":"opt_bouquet_size","label":"Bouquet Size","type":"select","options":["Small","Medium","Large"],"required":true}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'crochet-flower-bouquets'),
    'little-sunshine-bouquet',
    'Little Sunshine Bouquet',
    'Bright sunflower-inspired crochet blooms crafted to bring warmth to any celebration.',
    799,
    'in_stock',
    TRUE,
    TRUE,
    '[{"id":"opt_flower_colour","label":"Flower Colour","type":"select","options":["Yellow","Ivory","White"],"required":true},{"id":"opt_ribbon_colour","label":"Ribbon Colour","type":"select","options":["Cream","Sage Green","White"],"required":false},{"id":"opt_bouquet_size","label":"Bouquet Size","type":"select","options":["Small","Medium","Large"],"required":true}]'::jsonb
  ),

  -- Mini Flower Bouquets
  (
    (SELECT id FROM public.categories WHERE slug = 'mini-flower-bouquets'),
    'mini-daisy-bouquet',
    'Mini Daisy Bouquet',
    'A petite handcrafted crochet daisy bouquet ideal for thoughtful everyday gestures.',
    399,
    'in_stock',
    FALSE,
    TRUE,
    '[{"id":"opt_flower_colour","label":"Flower Colour","type":"select","options":["White","Yellow","Blush Pink"],"required":true},{"id":"opt_ribbon_colour","label":"Ribbon Colour","type":"select","options":["White","Cream","Blush Pink"],"required":false}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'mini-flower-bouquets'),
    'tiny-tulip-bouquet',
    'Tiny Tulip Bouquet',
    'Delicate miniature crochet tulips wrapped neatly for sweet gifting.',
    449,
    'in_stock',
    FALSE,
    TRUE,
    '[{"id":"opt_flower_colour","label":"Flower Colour","type":"select","options":["Lavender","Blush Pink","Yellow","Red"],"required":true},{"id":"opt_ribbon_colour","label":"Ribbon Colour","type":"select","options":["White","Cream","Sage Green"],"required":false}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'mini-flower-bouquets'),
    'pocket-rose-bouquet',
    'Pocket Rose Bouquet',
    'A charming pocket-sized crochet rose keepsake crafted with care.',
    499,
    'made_to_order',
    FALSE,
    TRUE,
    '[{"id":"opt_flower_colour","label":"Flower Colour","type":"select","options":["Red","Blush Pink","Ivory"],"required":true},{"id":"opt_ribbon_colour","label":"Ribbon Colour","type":"select","options":["White","Cream","Blush Pink"],"required":false}]'::jsonb
  ),

  -- Personalised Keepsakes
  (
    (SELECT id FROM public.categories WHERE slug = 'personalised-keepsakes'),
    'your-forever-blooms',
    'Your Forever Blooms',
    'A bespoke floral keepsake personalised with your chosen name and heartfelt message.',
    1499,
    'made_to_order',
    TRUE,
    TRUE,
    '[{"id":"opt_personalised_name","label":"Personalised Name","type":"text","placeholder":"Enter the name you would like to personalise","required":false},{"id":"opt_personalised_message","label":"Personalised Message","type":"textarea","placeholder":"Write your special message here","required":false}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'personalised-keepsakes'),
    'name-memory-keepsake',
    'Name & Memory Keepsake',
    'Handcrafted keepsake designed to celebrate a cherished name and special memory.',
    899,
    'made_to_order',
    FALSE,
    TRUE,
    '[{"id":"opt_personalised_name","label":"Personalised Name","type":"text","placeholder":"Enter the name you would like to personalise","required":false},{"id":"opt_personalised_message","label":"Personalised Message","type":"textarea","placeholder":"Write your special message here","required":false}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'personalised-keepsakes'),
    'personalised-gift-box',
    'Personalised Gift Box',
    'Curated keepsake gift box finished with custom name and message details.',
    1199,
    'in_stock',
    FALSE,
    TRUE,
    '[{"id":"opt_personalised_name","label":"Personalised Name","type":"text","placeholder":"Enter the name you would like to personalise","required":false},{"id":"opt_personalised_message","label":"Personalised Message","type":"textarea","placeholder":"Write your special message here","required":false}]'::jsonb
  ),

  -- Crochet Charms & Keychains
  (
    (SELECT id FROM public.categories WHERE slug = 'crochet-charms-keychains'),
    'mini-flower-keychain',
    'Mini Flower Keychain',
    'A delicate handmade crochet flower keychain for keys, bags, or everyday keepsakes.',
    199,
    'in_stock',
    FALSE,
    TRUE,
    '[{"id":"opt_colour","label":"Colour","type":"select","options":["Blush Pink","Lavender","Yellow","White"],"required":true},{"id":"opt_personalised_name","label":"Personalised Name","type":"text","placeholder":"Optional name tag","required":false}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'crochet-charms-keychains'),
    'crochet-teddy-charm',
    'Crochet Teddy Charm',
    'Sweet handmade crochet teddy charm crafted for thoughtful everyday gifting.',
    299,
    'in_stock',
    FALSE,
    TRUE,
    '[{"id":"opt_colour","label":"Colour","type":"select","options":["Cream","Warm Taupe","Blush Pink"],"required":true},{"id":"opt_personalised_name","label":"Personalised Name","type":"text","placeholder":"Optional name tag","required":false}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'crochet-charms-keychains'),
    'daisy-bag-charm',
    'Daisy Bag Charm',
    'Handcrafted crochet daisy bag charm designed to brighten everyday accessories.',
    249,
    'made_to_order',
    FALSE,
    TRUE,
    '[{"id":"opt_colour","label":"Colour","type":"select","options":["White","Yellow","Lavender"],"required":true},{"id":"opt_personalised_name","label":"Personalised Name","type":"text","placeholder":"Optional name tag","required":false}]'::jsonb
  ),

  -- Special Occasion Gifts
  (
    (SELECT id FROM public.categories WHERE slug = 'special-occasion-gifts'),
    'birthday-bloom-box',
    'Birthday Bloom Box',
    'A celebratory handmade floral gift box crafted to make birthdays unforgettable.',
    1499,
    'in_stock',
    FALSE,
    TRUE,
    '[{"id":"opt_gift_message","label":"Gift Message","type":"textarea","placeholder":"Write your birthday message here","required":false},{"id":"opt_colour_theme","label":"Colour Theme","type":"select","options":["Blush Pink & Ivory","Lavender & Cream","Sunshine Yellow"],"required":true},{"id":"opt_special_instructions","label":"Special Instructions","type":"textarea","placeholder":"Tell us any additional requirements","required":false}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'special-occasion-gifts'),
    'anniversary-keepsake',
    'Anniversary Keepsake',
    'Romantic handmade floral keepsake crafted to honour milestones and lasting memories.',
    1799,
    'made_to_order',
    FALSE,
    TRUE,
    '[{"id":"opt_gift_message","label":"Gift Message","type":"textarea","placeholder":"Write your anniversary message here","required":false},{"id":"opt_colour_theme","label":"Colour Theme","type":"select","options":["Red & Ivory","Blush Pink & Cream","Lavender & White"],"required":true},{"id":"opt_special_instructions","label":"Special Instructions","type":"textarea","placeholder":"Tell us any additional requirements","required":false}]'::jsonb
  ),
  (
    (SELECT id FROM public.categories WHERE slug = 'special-occasion-gifts'),
    'just-because-gift-set',
    'Just Because Gift Set',
    'A warm, thoughtful handmade keepsake set for spontaneous moments of appreciation.',
    999,
    'in_stock',
    FALSE,
    TRUE,
    '[{"id":"opt_gift_message","label":"Gift Message","type":"textarea","placeholder":"Write your message here","required":false},{"id":"opt_colour_theme","label":"Colour Theme","type":"select","options":["Pastel Mix","Ivory & Sage","Blush Pink"],"required":true},{"id":"opt_special_instructions","label":"Special Instructions","type":"textarea","placeholder":"Tell us any additional requirements","required":false}]'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;
