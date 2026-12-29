export interface CollectionCategory {
  id: string;
  title: string;
  description: string;
  image?: string;
  to: string;
}

export const FEATURED_BOUQUET_IMAGE =
  '/images/products/Crocheted%20Pink%20Lily%20Bouquet%20with%20NEK%20Tag.png';

export const COLLECTION_CATEGORIES: CollectionCategory[] = [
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
