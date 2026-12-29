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
