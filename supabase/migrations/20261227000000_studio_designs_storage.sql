-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 08: Private Storage Bucket for Customer Studio Design Previews
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('studio-designs', 'studio-designs', FALSE)
ON CONFLICT (id) DO NOTHING;

-- Allow anonymous & authenticated customers to upload their custom design PNG
CREATE POLICY "Anyone can upload studio design previews"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'studio-designs');

-- Only admins can view or delete customer studio design previews
CREATE POLICY "Admins can view studio design previews"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'studio-designs'
    AND public.is_admin()
  );

CREATE POLICY "Admins can delete studio design previews"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'studio-designs'
    AND public.is_admin()
  );
