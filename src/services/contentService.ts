import { supabase } from '@/lib/supabase';
import { validateProductImageFile } from '@/services/productImageService';

export const SITE_ASSETS_BUCKET = 'site-assets';

export interface HomeContentData {
  heroEyebrow: string;
  heroHeading: string;
  heroDescription: string;
  heroImage: string;
  storyEyebrow: string;
  storyHeading: string;
  storyDescription: string;
  storyImage: string;
  customEyebrow: string;
  customHeading: string;
  customDescription: string;
  customImage: string;
  finalCtaHeading: string;
  finalCtaDescription: string;
}

export interface OurStoryContentData {
  heroEyebrow: string;
  heroHeading: string;
  heroDescription: string;
  heroImage: string;
  storyHeading: string;
  storyParagraph1: string;
  storyParagraph2: string;
  storyImage: string;
  finalCtaHeading: string;
  finalCtaDescription: string;
}

export interface CollectionsContentData {
  heroEyebrow: string;
  heroHeading: string;
  heroDescription: string;
  featuredEyebrow: string;
  featuredHeading: string;
  featuredDescription: string;
  featuredImage: string;
  customCtaHeading: string;
  customCtaDescription: string;
}

export interface CustomCreationsContentData {
  heroEyebrow: string;
  heroHeading: string;
  heroDescription: string;
  heroImage: string;
  finalCtaHeading: string;
  finalCtaDescription: string;
}

export interface ContactContentData {
  heroEyebrow: string;
  heroHeading: string;
  heroDescription: string;
  instagramHandle: string;
  instagramUrl: string;
  finalCtaHeading: string;
  finalCtaDescription: string;
}

export interface FooterContentData {
  tagline: string;
  description: string;
  copyrightNote: string;
}

export interface SiteContentMap {
  home: HomeContentData;
  our_story: OurStoryContentData;
  collections: CollectionsContentData;
  custom_creations: CustomCreationsContentData;
  contact: ContactContentData;
  footer: FooterContentData;
}

export type SiteContentKey = keyof SiteContentMap;

export interface DbSiteContentRow<K extends SiteContentKey = SiteContentKey> {
  id: string;
  section_key: K;
  title: string;
  content: SiteContentMap[K];
  is_active: boolean;
  updated_at: string;
}

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  home: {
    heroEyebrow: 'NEK – NEVER ENDING KEEPSAKE',
    heroHeading: 'Flowers That Stay.\nMemories That Last.',
    heroDescription:
      'Handcrafted floral creations and meaningful keepsakes, thoughtfully made to celebrate your special moments.',
    heroImage:
      '/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png',
    storyEyebrow: 'Our Story',
    storyHeading: 'Every Creation Holds a Story.',
    storyDescription:
      'At NEK, every creation is made to turn ordinary moments into something worth remembering. We believe thoughtful handmade gifts carry emotions that last beyond the moment they are given.',
    storyImage:
      '/images/products/Crocheted%20Pink%20and%20Cream%20Keepsake%20Bouquet.png',
    customEyebrow: 'Custom Creations',
    customHeading: 'Something Special, Made Just for You.',
    customDescription:
      "Have something unique in mind? Let's turn your ideas into a meaningful handmade keepsake.",
    customImage:
      '/images/products/Crocheted%20Lavender%20Rose%20Bouquet.png',
    finalCtaHeading: 'Make Every Moment a Keepsake.',
    finalCtaDescription:
      'Find something special or create a gift that tells your story.',
  },
  our_story: {
    heroEyebrow: 'Our Story',
    heroHeading: 'Every Flower Holds a Story.',
    heroDescription:
      'At Never Ending Keepsake, we believe that the most beautiful moments deserve to last. Through handmade floral creations and personalised gifts, we turn thoughtful gestures into lasting memories.',
    heroImage:
      '/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png',
    storyHeading: 'Turning Moments Into Timeless Keepsakes',
    storyParagraph1:
      'Never Ending Keepsake was shaped around a simple idea: the gifts we give for meaningful occasions should stay with the people we care about long after the celebration ends.',
    storyParagraph2:
      'Through handmade crochet florals, charms, keychains, and personalised arrangements, each piece is created to hold emotion, warmth, and intention.',
    storyImage:
      '/images/products/Crocheted%20Pink%20and%20Cream%20Keepsake%20Bouquet.png',
    finalCtaHeading: "Let's Create Something Meaningful.",
    finalCtaDescription:
      'Have a special moment to celebrate? Let us help you turn it into a keepsake.',
  },
  collections: {
    heroEyebrow: 'NEK COLLECTIONS',
    heroHeading: 'Discover Our Collections',
    heroDescription:
      'Thoughtfully handcrafted floral creations and meaningful keepsakes, made to celebrate the moments that matter.',
    featuredEyebrow: 'Featured Collection',
    featuredHeading: 'Flowers Made to Stay',
    featuredDescription:
      'Explore our handmade crochet bouquets, thoughtfully arranged to make every gift memorable.',
    featuredImage:
      '/images/products/Crocheted%20Pink%20Lily%20Bouquet%20with%20NEK%20Tag.png',
    customCtaHeading: 'Have Something Special in Mind?',
    customCtaDescription:
      'Create a personalised keepsake that makes your special moment even more meaningful.',
  },
  custom_creations: {
    heroEyebrow: 'NEK Custom Creations',
    heroHeading: 'Made Just for You.',
    heroDescription:
      'Turn your ideas into a personalised handmade floral keepsake—thoughtfully crafted to reflect your colours, occasion, and story.',
    heroImage:
      '/images/products/Crocheted%20Lavender%20Rose%20Bouquet.png',
    finalCtaHeading: 'Ready to Create a Lasting Keepsake?',
    finalCtaDescription:
      'Browse our ready collections or reach out directly to discuss your custom gift.',
  },
  contact: {
    heroEyebrow: 'Contact NEK',
    heroHeading: "We'd Love to Hear From You.",
    heroDescription:
      "Have a question, a gifting idea or a special request? We'd love to help you create something meaningful.",
    instagramHandle: '@neverendingkeepsake',
    instagramUrl: 'https://www.instagram.com/neverendingkeepsake/',
    finalCtaHeading: "Let's Make Your Next Gift Special.",
    finalCtaDescription:
      'Discover our handmade floral collections and keepsakes.',
  },
  footer: {
    tagline: 'Turning moments into timeless keepsakes.',
    description: 'Handmade floral gifting and personalised keepsakes.',
    copyrightNote: 'Handcrafted with care.',
  },
};

export async function fetchSiteContent<K extends SiteContentKey>(
  sectionKey: K
): Promise<SiteContentMap[K]> {
  const fallback = DEFAULT_SITE_CONTENT[sectionKey];
  if (!supabase) return fallback;

  const { data, error } = await supabase
    .from('site_content')
    .select('content, is_active')
    .eq('section_key', sectionKey)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) {
    return fallback;
  }

  return {
    ...fallback,
    ...(data.content as Partial<SiteContentMap[K]>),
  };
}

export async function fetchAllSiteContent(): Promise<DbSiteContentRow[]> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase
    .from('site_content')
    .select('*')
    .order('section_key', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as DbSiteContentRow[];
}

export async function upsertSiteContent<K extends SiteContentKey>(
  sectionKey: K,
  title: string,
  content: SiteContentMap[K],
  isActive: boolean
): Promise<DbSiteContentRow<K>> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase
    .from('site_content')
    .upsert(
      {
        section_key: sectionKey,
        title,
        content,
        is_active: isActive,
      },
      { onConflict: 'section_key' }
    )
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as DbSiteContentRow<K>;
}

export async function uploadSiteAsset(
  sectionKey: SiteContentKey,
  file: File
): Promise<string> {
  const validationError = validateProductImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const storagePath = `${sectionKey}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(SITE_ASSETS_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from(SITE_ASSETS_BUCKET)
    .getPublicUrl(storagePath);

  return data.publicUrl;
}
