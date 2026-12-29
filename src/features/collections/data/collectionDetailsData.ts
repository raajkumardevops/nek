export type CollectionProductAvailability = 'In Stock' | 'Made to Order';

export interface CollectionProductItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  availability: CollectionProductAvailability;
  price?: number;
  featuredOrder: number;
  newestOrder: number;
}

export interface CollectionDetailData {
  slug: string;
  title: string;
  description: string;
  bannerImage?: string;
  products: CollectionProductItem[];
}

export const COLLECTION_DETAILS_MAP: Record<string, CollectionDetailData> = {
  'floral-bouquets': {
    slug: 'floral-bouquets',
    title: 'Floral Bouquets',
    description:
      'Handcrafted crochet bouquets designed to stay blooming for years—thoughtfully arranged for birthdays, anniversaries, and meaningful gifting.',
    bannerImage:
      '/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png',
    products: [
      {
        id: 'lavender-tulips',
        slug: 'lavender-tulips',
        name: 'Lavender Tulips',
        description:
          'Soft lavender crochet tulips arranged into a calm, romantic keepsake.',
        image:
          '/images/products/Crocheted%20Lavender%20Tulip%20Keepsake%20Bouquet.png',
        availability: 'Made to Order',
        featuredOrder: 1,
        newestOrder: 6,
      },
      {
        id: 'pink-lily-romance',
        slug: 'pink-lily-romance',
        name: 'Pink Lily Romance',
        description:
          'Delicate pink lily blooms finished with the signature NEK keepsake tag.',
        image:
          '/images/products/Crocheted%20Pink%20Lily%20Bouquet%20with%20NEK%20Tag.png',
        availability: 'In Stock',
        featuredOrder: 2,
        newestOrder: 8,
      },
      {
        id: 'golden-sunshine',
        slug: 'golden-sunshine',
        name: 'Golden Sunshine',
        description:
          'Warm sunflower and daisy stems crafted to brighten any celebration.',
        image:
          '/images/products/Crocheted%20Sunflower%20and%20Daisy%20Bouquet.png',
        availability: 'In Stock',
        featuredOrder: 3,
        newestOrder: 5,
      },
      {
        id: 'royal-romance',
        slug: 'royal-romance',
        name: 'Royal Romance',
        description:
          'Classic handcrafted roses accented with a rich burgundy ribbon.',
        image:
          '/images/products/Crocheted%20Roses%20with%20Burgundy%20Ribbon%20Bouquet.png',
        availability: 'Made to Order',
        featuredOrder: 4,
        newestOrder: 7,
      },
      {
        id: 'blue-serenity',
        slug: 'blue-serenity',
        name: 'Blue Serenity',
        description:
          'Peaceful blue and cream crochet blooms arranged for timeless gifting.',
        image:
          '/images/products/Crocheted%20Blue%20and%20Cream%20Keepsake%20Bouquet.png',
        availability: 'In Stock',
        featuredOrder: 5,
        newestOrder: 4,
      },
      {
        id: 'never-ending-keepsake',
        slug: 'never-ending-keepsake',
        name: 'Never-Ending Keepsake Bouquet',
        description:
          'Signature handcrafted crochet bouquet created to turn moments into lasting memories.',
        image:
          '/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png',
        availability: 'Made to Order',
        featuredOrder: 6,
        newestOrder: 3,
      },
      {
        id: 'pink-cream-keepsake',
        slug: 'pink-cream-keepsake',
        name: 'Pink & Cream Keepsake',
        description:
          'Gentle pastel pink and cream crochet blooms wrapped for warm celebrations.',
        image:
          '/images/products/Crocheted%20Pink%20and%20Cream%20Keepsake%20Bouquet.png',
        availability: 'In Stock',
        featuredOrder: 7,
        newestOrder: 2,
      },
      {
        id: 'lavender-rose-keepsake',
        slug: 'lavender-rose-keepsake',
        name: 'Lavender Rose Keepsake',
        description:
          'Handcrafted lavender roses arranged for soft, understated gifting.',
        image:
          '/images/products/Crocheted%20Lavender%20Rose%20Bouquet.png',
        availability: 'Made to Order',
        featuredOrder: 8,
        newestOrder: 1,
      },
    ],
  },
  charms: {
    slug: 'charms',
    title: 'Charms',
    description:
      'Delicate handmade charms crafted to personalise everyday keepsakes and gifts.',
    products: [],
  },
  keychains: {
    slug: 'keychains',
    title: 'Keychains',
    description:
      'Thoughtful miniature floral keychains made for gifting and daily use.',
    products: [],
  },
};
