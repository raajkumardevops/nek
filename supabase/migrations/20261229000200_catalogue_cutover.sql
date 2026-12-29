-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 05B: Atomic Catalogue Cutover (5 New Collections + 25 New Products)
-- ============================================================================

BEGIN;

DO $$
DECLARE
  v_new_cats_inactive INTEGER;
  v_legacy_cats_active INTEGER;
  v_new_prods_inactive INTEGER;
  v_legacy_prods_active INTEGER;
  v_rows INTEGER;
BEGIN
  -- 1. Pre-cutover validation
  SELECT COUNT(*) INTO v_new_cats_inactive
  FROM public.categories
  WHERE slug IN (
    'flower-bouquets', 'keychains', 'gift-containers', 'single-flowers', 'table-items'
  )
    AND is_active = FALSE;

  IF v_new_cats_inactive <> 5 THEN
    RAISE EXCEPTION 'Pre-cutover check failed: expected 5 inactive new collections, found %', v_new_cats_inactive;
  END IF;

  SELECT COUNT(*) INTO v_legacy_cats_active
  FROM public.categories
  WHERE slug IN (
    'crochet-flower-bouquets', 'mini-flower-bouquets', 'personalised-keepsakes',
    'crochet-charms-keychains', 'special-occasion-gifts'
  )
    AND is_active = TRUE;

  IF v_legacy_cats_active <> 5 THEN
    RAISE EXCEPTION 'Pre-cutover check failed: expected 5 active legacy collections, found %', v_legacy_cats_active;
  END IF;

  SELECT COUNT(*) INTO v_new_prods_inactive
  FROM public.products
  WHERE slug IN (
    'everlasting-rose-bouquet', 'blush-bloom-bouquet', 'daisy-daydream', 'lavender-love', 'little-sunshine-bouquet',
    'daisy-charm', 'sunshine-charm', 'tulip-love', 'teddy-hug', 'berry-bliss',
    'bloom-box', 'love-basket', 'sunshine-bucket', 'forever-gift-crate', 'mini-celebration-box',
    'forever-rose', 'sunny-bloom', 'pink-tulip', 'little-daisy', 'lavender-grace',
    'bloom-vase', 'daisy-coasters', 'tiny-garden', 'floral-runner', 'petal-glow'
  )
    AND is_active = FALSE;

  IF v_new_prods_inactive <> 25 THEN
    RAISE EXCEPTION 'Pre-cutover check failed: expected 25 inactive new products, found %', v_new_prods_inactive;
  END IF;

  SELECT COUNT(*) INTO v_legacy_prods_active
  FROM public.products
  WHERE slug IN (
    'daisy-daydream-bouquet',
    'lavender-love-bouquet',
    'mini-daisy-bouquet',
    'pocket-rose-bouquet',
    'tiny-tulip-bouquet',
    'name-memory-keepsake',
    'personalised-gift-box',
    'your-forever-blooms',
    'crochet-teddy-charm',
    'daisy-bag-charm',
    'mini-flower-keychain',
    'anniversary-keepsake',
    'birthday-bloom-box',
    'just-because-gift-set'
  )
    AND is_active = TRUE;

  IF v_legacy_prods_active <> 14 THEN
    RAISE EXCEPTION 'Pre-cutover check failed: expected 14 active legacy products, found %', v_legacy_prods_active;
  END IF;

  -- 2. Activate 5 new collections
  UPDATE public.categories
  SET is_active = TRUE
  WHERE slug IN (
    'flower-bouquets', 'keychains', 'gift-containers', 'single-flowers', 'table-items'
  )
    AND is_active = FALSE;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 5 THEN
    RAISE EXCEPTION 'Cutover aborted: expected 5 new collections activated, got %', v_rows;
  END IF;

  -- 3. Activate 25 new products
  UPDATE public.products
  SET is_active = TRUE
  WHERE slug IN (
    'everlasting-rose-bouquet', 'blush-bloom-bouquet', 'daisy-daydream', 'lavender-love', 'little-sunshine-bouquet',
    'daisy-charm', 'sunshine-charm', 'tulip-love', 'teddy-hug', 'berry-bliss',
    'bloom-box', 'love-basket', 'sunshine-bucket', 'forever-gift-crate', 'mini-celebration-box',
    'forever-rose', 'sunny-bloom', 'pink-tulip', 'little-daisy', 'lavender-grace',
    'bloom-vase', 'daisy-coasters', 'tiny-garden', 'floral-runner', 'petal-glow'
  )
    AND is_active = FALSE;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 25 THEN
    RAISE EXCEPTION 'Cutover aborted: expected 25 new products activated, got %', v_rows;
  END IF;

  -- 4. Deactivate 5 legacy collections
  UPDATE public.categories
  SET is_active = FALSE
  WHERE slug IN (
    'crochet-flower-bouquets', 'mini-flower-bouquets', 'personalised-keepsakes',
    'crochet-charms-keychains', 'special-occasion-gifts'
  )
    AND is_active = TRUE;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 5 THEN
    RAISE EXCEPTION 'Cutover aborted: expected 5 legacy collections deactivated, got %', v_rows;
  END IF;

  -- 5. Deactivate 14 legacy products
  UPDATE public.products
  SET is_active = FALSE
  WHERE slug IN (
    'daisy-daydream-bouquet',
    'lavender-love-bouquet',
    'mini-daisy-bouquet',
    'pocket-rose-bouquet',
    'tiny-tulip-bouquet',
    'name-memory-keepsake',
    'personalised-gift-box',
    'your-forever-blooms',
    'crochet-teddy-charm',
    'daisy-bag-charm',
    'mini-flower-keychain',
    'anniversary-keepsake',
    'birthday-bloom-box',
    'just-because-gift-set'
  )
    AND is_active = TRUE;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 14 THEN
    RAISE EXCEPTION 'Cutover aborted: expected 14 legacy products deactivated, got %', v_rows;
  END IF;
END;
$$;

COMMIT;
