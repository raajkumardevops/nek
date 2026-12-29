export interface FeaturedCollectionItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  to: string;
}

export interface BestSellerItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
}

export const HERO_IMAGE =
  '/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png';

export const BRAND_STORY_IMAGE =
  '/images/products/Crocheted%20Pink%20and%20Cream%20Keepsake%20Bouquet.png';

export const CUSTOM_CREATIONS_IMAGE =
  '/images/products/Crocheted%20Lavender%20Rose%20Bouquet.png';

export const FEATURED_COLLECTIONS: FeaturedCollectionItem[] = [
  {
    id: 'floral-bouquets',
    title: 'Floral Bouquets',
    description:
      'Handcrafted crochet bouquets designed to stay blooming for years.',
    image:
      '/images/products/Crocheted%20Pink%20and%20Cream%20Keepsake%20Bouquet.png',
    to: '/collections/floral-bouquets',
  },
  {
    id: 'charms',
    title: 'Charms',
    description:
      'Delicate handmade charms crafted to personalise everyday keepsakes.',
    to: '/collections/charms',
  },
  {
    id: 'keychains',
    title: 'Keychains',
    description:
      'Thoughtful miniature floral keychains made for gifting and daily use.',
    to: '/collections/keychains',
  },
  {
    id: 'custom-creations',
    title: 'Custom Creations',
    description:
      'Personalised floral gifts tailored to your colours, occasion, and story.',
    image:
      '/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png',
    to: '/custom-creations',
  },
];

export const BEST_SELLERS: BestSellerItem[] = [
  {
    id: 'lavender-tulips',
    name: 'Lavender Tulips',
    slug: 'lavender-tulips',
    description:
      'Soft lavender crochet tulips arranged into a calm, romantic keepsake.',
    image:
      '/images/products/Crocheted%20Lavender%20Tulip%20Keepsake%20Bouquet.png',
  },
  {
    id: 'pink-lily-romance',
    name: 'Pink Lily Romance',
    slug: 'pink-lily-romance',
    description:
      'Delicate pink lily blooms finished with the signature NEK keepsake tag.',
    image:
      '/images/products/Crocheted%20Pink%20Lily%20Bouquet%20with%20NEK%20Tag.png',
  },
  {
    id: 'golden-sunshine',
    name: 'Golden Sunshine',
    slug: 'golden-sunshine',
    description:
      'Warm sunflower and daisy stems crafted to brighten any celebration.',
    image:
      '/images/products/Crocheted%20Sunflower%20and%20Daisy%20Bouquet.png',
  },
  {
    id: 'royal-romance',
    name: 'Royal Romance',
    slug: 'royal-romance',
    description:
      'Classic handcrafted roses accented with a rich burgundy ribbon.',
    image:
      '/images/products/Crocheted%20Roses%20with%20Burgundy%20Ribbon%20Bouquet.png',
  },
  {
    id: 'blue-serenity',
    name: 'Blue Serenity',
    slug: 'blue-serenity',
    description:
      'Peaceful blue and cream crochet blooms arranged for timeless gifting.',
    image:
      '/images/products/Crocheted%20Blue%20and%20Cream%20Keepsake%20Bouquet.png',
  },
  {
    id: 'sunshine-teddy',
    name: 'Sunshine Teddy',
    slug: 'sunshine-teddy',
    description:
      'A cheerful keepsake arrangement crafted for warm, memorable gifting.',
    image: '/images/products/Crocheted%20Lavender%20Rose%20Bouquet.png',
  },
];

export const WHY_CHOOSE_NEK: WhyChooseItem[] = [
  {
    id: 'thoughtfully-handmade',
    title: 'Thoughtfully Handmade',
    description:
      'Each piece is carefully crafted by hand with attention to detail.',
  },
  {
    id: 'personal-touch',
    title: 'Personal Touch',
    description:
      'Customisable colours, arrangements, and details tailored to your gift.',
  },
  {
    id: 'meaningful-gifting',
    title: 'Meaningful Gifting',
    description:
      'Designed to carry warmth and sentiment beyond the moment it is given.',
  },
  {
    id: 'special-moments',
    title: 'Made for Special Moments',
    description:
      'Created for birthdays, anniversaries, friendships, and celebrations.',
  },
];

export const INSTAGRAM_GALLERY: GalleryItem[] = [
  {
    id: 'ig-1',
    src: '/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png',
    alt: 'Crocheted Never-Ending Keepsake Bouquet',
  },
  {
    id: 'ig-2',
    src: '/images/products/Crocheted%20Pink%20Lily%20Bouquet%20with%20NEK%20Tag.png',
    alt: 'Crocheted Pink Lily Bouquet with NEK Tag',
  },
  {
    id: 'ig-3',
    src: '/images/products/Crocheted%20Lavender%20Tulip%20Keepsake%20Bouquet.png',
    alt: 'Crocheted Lavender Tulip Keepsake Bouquet',
  },
  {
    id: 'ig-4',
    src: '/images/products/Crocheted%20Sunflower%20and%20Daisy%20Bouquet.png',
    alt: 'Crocheted Sunflower and Daisy Bouquet',
  },
  {
    id: 'ig-5',
    src: '/images/products/Crocheted%20Roses%20with%20Burgundy%20Ribbon%20Bouquet.png',
    alt: 'Crocheted Roses with Burgundy Ribbon Bouquet',
  },
  {
    id: 'ig-6',
    src: '/images/products/Crocheted%20Blue%20and%20Cream%20Keepsake%20Bouquet.png',
    alt: 'Crocheted Blue and Cream Keepsake Bouquet',
  },
];
