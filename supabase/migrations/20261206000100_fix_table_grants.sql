-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 11B: Table & Column Privilege Correction
-- ============================================================================

-- 0. Ensure schema USAGE is granted to anon and authenticated
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 1. Revoke all existing table privileges (including TRUNCATE, REFERENCES, TRIGGER)
REVOKE ALL ON TABLE
  public.profiles,
  public.categories,
  public.products,
  public.product_images,
  public.enquiries,
  public.orders,
  public.order_items,
  public.payments
FROM PUBLIC, anon, authenticated;

-- 2. Anonymous role (`anon`) privileges
--    Public catalogue read + guest enquiry submission only
GRANT SELECT ON TABLE
  public.categories,
  public.products,
  public.product_images
TO anon;

GRANT INSERT ON TABLE public.enquiries TO anon;

-- 3. Authenticated role (`authenticated`) privileges
--    SELECT on all 8 tables (enforced by RLS per user / admin)
GRANT SELECT ON TABLE
  public.profiles,
  public.categories,
  public.products,
  public.product_images,
  public.enquiries,
  public.orders,
  public.order_items,
  public.payments
TO authenticated;

--    profiles: column-level UPDATE only (prevents role escalation)
GRANT UPDATE (full_name, email, phone) ON TABLE public.profiles TO authenticated;

--    Admin-managed tables & customer enquiry submission (enforced by RLS)
GRANT INSERT, UPDATE, DELETE ON TABLE
  public.categories,
  public.products,
  public.product_images,
  public.enquiries,
  public.orders,
  public.order_items,
  public.payments
TO authenticated;
