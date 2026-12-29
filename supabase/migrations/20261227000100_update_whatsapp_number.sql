-- ============================================================================
-- NEK – Never Ending Keepsake
-- Update business_settings.contact_info.whatsappNumber to 919840343415
-- ============================================================================

UPDATE public.business_settings
SET setting_value = jsonb_set(
  setting_value,
  '{whatsappNumber}',
  '"919344247165"'::jsonb,
  TRUE
)
WHERE setting_key = 'contact_info';
