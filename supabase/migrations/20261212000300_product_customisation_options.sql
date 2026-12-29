-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 18: Product-Specific Customisation Options
-- ============================================================================

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS customisation_options JSONB NOT NULL DEFAULT '[]'::jsonb;
