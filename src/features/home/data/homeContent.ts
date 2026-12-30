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

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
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
    to: '/studio',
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

export const HOME_FAQS: FaqItem[] = [
  {
    id: 'handmade',
    question: 'Are all NEK products handmade?',
    answer:
      'Yes. Every piece is thoughtfully handmade with care and attention to detail. Small variations are part of what makes each creation unique.',
  },
  {
    id: 'customise',
    question: 'Can I customise my bouquet or gift?',
    answer:
      'Absolutely! You can enquire about custom colours, flower arrangements and personal touches. You can also create your own bouquet using the NEK Studio.',
  },
  {
    id: 'place-order',
    question: 'How do I place an order?',
    answer:
      'Explore our collections, choose a product and submit an enquiry. For custom creations, submit your design through NEK Studio. Our team will contact you through WhatsApp to discuss your order.',
  },
  {
    id: 'timeline',
    question: 'How long does it take to make my order?',
    answer:
      "Our products are handmade to order, so preparation time depends on the design and complexity. We'll confirm the estimated timeline with you before proceeding.",
  },
  {
    id: 'long-lasting',
    question: 'Are crochet flowers suitable as long-lasting gifts?',
    answer:
      "Yes! Unlike fresh flowers, crochet flowers don't wilt. With gentle care, they can remain a meaningful keepsake for years.",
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
