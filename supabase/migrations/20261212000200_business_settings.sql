-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 17: Business Settings & Configuration
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.business_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_business_settings_key
  ON public.business_settings(setting_key);

DROP TRIGGER IF EXISTS trg_business_settings_updated_at ON public.business_settings;
CREATE TRIGGER trg_business_settings_updated_at
  BEFORE UPDATE ON public.business_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS & Grants
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.business_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.business_settings TO authenticated;

CREATE POLICY "Public can view public business settings"
  ON public.business_settings FOR SELECT
  USING (is_public = TRUE);

CREATE POLICY "Admins have full access to business settings"
  ON public.business_settings FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Idempotent initial seed
INSERT INTO public.business_settings (setting_key, setting_value, is_public, description)
VALUES
  (
    'business_profile',
    '{
      "businessName": "NEK – Never Ending Keepsake",
      "businessDescription": "Handmade floral gifting and personalised keepsakes.",
      "businessLogoUrl": "/images/brand/nek-logo.png"
    }'::jsonb,
    TRUE,
    'Public business identity and logo'
  ),
  (
    'contact_info',
    '{
      "publicEmail": "",
      "phoneNumber": "",
      "whatsappNumber": "",
      "businessAddress": ""
    }'::jsonb,
    TRUE,
    'Public customer contact details'
  ),
  (
    'social_media',
    '{
      "instagramUrl": "https://www.instagram.com/neverendingkeepsake/",
      "facebookUrl": "",
      "pinterestUrl": ""
    }'::jsonb,
    TRUE,
    'Public social media profile links'
  ),
  (
    'regional_settings',
    '{
      "country": "India",
      "currencyCode": "INR",
      "currencySymbol": "₹",
      "timezone": "Asia/Kolkata"
    }'::jsonb,
    TRUE,
    'Regional currency and timezone formatting'
  ),
  (
    'order_configuration',
    '{
      "customOrdersEnabled": true,
      "internalEnquiryNotes": "",
      "orderEnquiryPrefix": "Hello NEK!"
    }'::jsonb,
    FALSE,
    'Private operational order and enquiry configuration'
  ),
  (
    'website_preferences',
    '{
      "announcementEnabled": false,
      "announcementMessage": "",
      "maintenanceMode": false
    }'::jsonb,
    TRUE,
    'Public storefront announcement bar and maintenance mode'
  )
ON CONFLICT (setting_key) DO NOTHING;
