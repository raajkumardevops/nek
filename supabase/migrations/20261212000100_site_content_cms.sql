-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 16: Website Content CMS (`site_content` + `site-assets` bucket)
-- ============================================================================

-- 1. `public.site_content` table
CREATE TABLE IF NOT EXISTS public.site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_content_section_key
  ON public.site_content(section_key);

DROP TRIGGER IF EXISTS trg_site_content_updated_at ON public.site_content;
CREATE TRIGGER trg_site_content_updated_at
  BEFORE UPDATE ON public.site_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. RLS & Grants for `public.site_content`
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.site_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.site_content TO authenticated;

CREATE POLICY "Public can view active site content"
  ON public.site_content FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "Admins have full access to site content"
  ON public.site_content FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- 3. Storage bucket `site-assets` for CMS images
INSERT INTO storage.buckets (id, name, public)
VALUES ('site-assets', 'site-assets', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view site assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'site-assets');

CREATE POLICY "Admins can upload site assets"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'site-assets'
    AND public.is_admin()
  );

CREATE POLICY "Admins can update site assets"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'site-assets'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'site-assets'
    AND public.is_admin()
  );

CREATE POLICY "Admins can delete site assets"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'site-assets'
    AND public.is_admin()
  );

-- 4. Seed initial approved content (idempotent)
INSERT INTO public.site_content (section_key, title, content, is_active)
VALUES
  (
    'home',
    'Homepage',
    '{
      "heroEyebrow": "NEK – NEVER ENDING KEEPSAKE",
      "heroHeading": "Flowers That Stay.\nMemories That Last.",
      "heroDescription": "Handcrafted floral creations and meaningful keepsakes, thoughtfully made to celebrate your special moments.",
      "heroImage": "/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png",
      "storyEyebrow": "Our Story",
      "storyHeading": "Every Creation Holds a Story.",
      "storyDescription": "At NEK, every creation is made to turn ordinary moments into something worth remembering. We believe thoughtful handmade gifts carry emotions that last beyond the moment they are given.",
      "storyImage": "/images/products/Crocheted%20Pink%20and%20Cream%20Keepsake%20Bouquet.png",
      "customEyebrow": "Custom Creations",
      "customHeading": "Something Special, Made Just for You.",
      "customDescription": "Have something unique in mind? Let''s turn your ideas into a meaningful handmade keepsake.",
      "customImage": "/images/products/Crocheted%20Lavender%20Rose%20Bouquet.png",
      "finalCtaHeading": "Make Every Moment a Keepsake.",
      "finalCtaDescription": "Find something special or create a gift that tells your story."
    }'::jsonb,
    TRUE
  ),
  (
    'our_story',
    'Our Story',
    '{
      "heroEyebrow": "Our Story",
      "heroHeading": "Every Flower Holds a Story.",
      "heroDescription": "At Never Ending Keepsake, we believe that the most beautiful moments deserve to last. Through handmade floral creations and personalised gifts, we turn thoughtful gestures into lasting memories.",
      "heroImage": "/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png",
      "storyHeading": "Turning Moments Into Timeless Keepsakes",
      "storyParagraph1": "Never Ending Keepsake was shaped around a simple idea: the gifts we give for meaningful occasions should stay with the people we care about long after the celebration ends.",
      "storyParagraph2": "Through handmade crochet florals, charms, keychains, and personalised arrangements, each piece is created to hold emotion, warmth, and intention.",
      "storyImage": "/images/products/Crocheted%20Pink%20and%20Cream%20Keepsake%20Bouquet.png",
      "finalCtaHeading": "Let''s Create Something Meaningful.",
      "finalCtaDescription": "Have a special moment to celebrate? Let us help you turn it into a keepsake."
    }'::jsonb,
    TRUE
  ),
  (
    'collections',
    'Collections',
    '{
      "heroEyebrow": "NEK COLLECTIONS",
      "heroHeading": "Discover Our Collections",
      "heroDescription": "Thoughtfully handcrafted floral creations and meaningful keepsakes, made to celebrate the moments that matter.",
      "featuredEyebrow": "Featured Collection",
      "featuredHeading": "Flowers Made to Stay",
      "featuredDescription": "Explore our handmade crochet bouquets, thoughtfully arranged to make every gift memorable.",
      "featuredImage": "/images/products/Crocheted%20Pink%20Lily%20Bouquet%20with%20NEK%20Tag.png",
      "customCtaHeading": "Have Something Special in Mind?",
      "customCtaDescription": "Create a personalised keepsake that makes your special moment even more meaningful."
    }'::jsonb,
    TRUE
  ),
  (
    'custom_creations',
    'Custom Creations',
    '{
      "heroEyebrow": "NEK Custom Creations",
      "heroHeading": "Made Just for You.",
      "heroDescription": "Turn your ideas into a personalised handmade floral keepsake—thoughtfully crafted to reflect your colours, occasion, and story.",
      "heroImage": "/images/products/Crocheted%20Lavender%20Rose%20Bouquet.png",
      "finalCtaHeading": "Ready to Create a Lasting Keepsake?",
      "finalCtaDescription": "Browse our ready collections or reach out directly to discuss your custom gift."
    }'::jsonb,
    TRUE
  ),
  (
    'contact',
    'Contact & Social Links',
    '{
      "heroEyebrow": "Contact NEK",
      "heroHeading": "We''d Love to Hear From You.",
      "heroDescription": "Have a question, a gifting idea or a special request? We''d love to help you create something meaningful.",
      "instagramHandle": "@neverendingkeepsake",
      "instagramUrl": "https://www.instagram.com/neverendingkeepsake/",
      "finalCtaHeading": "Let''s Make Your Next Gift Special.",
      "finalCtaDescription": "Discover our handmade floral collections and keepsakes."
    }'::jsonb,
    TRUE
  ),
  (
    'footer',
    'Footer',
    '{
      "tagline": "Turning moments into timeless keepsakes.",
      "description": "Handmade floral gifting and personalised keepsakes.",
      "copyrightNote": "Handcrafted with care."
    }'::jsonb,
    TRUE
  )
ON CONFLICT (section_key) DO NOTHING;
