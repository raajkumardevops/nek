export type StudioCategory = 'Flowers' | 'Wrappers' | 'Ribbons' | 'Accessories';

export interface StudioAsset {
  id: string;
  name: string;
  category: StudioCategory;
  subCategory: string;
  price: number;
  image: string;
}

export const STUDIO_CATEGORIES: StudioCategory[] = [
  'Flowers',
  'Wrappers',
  'Ribbons',
  'Accessories',
];

export const CATEGORY_FILTERS: Record<StudioCategory, string[]> = {
  Flowers: ['All', 'Tulips', 'Lilies', 'Daisies', 'Roses', 'Lavender'],
  Wrappers: ['All', 'Pastel', 'Classic', 'Sage'],
  Ribbons: ['All', 'Burgundy', 'Lavender', 'Pink', 'Ivory', 'Sage'],
  Accessories: ['All', 'Cards', 'Add-ons'],
};

export const STUDIO_ASSETS: StudioAsset[] = [
  // Flowers (5)
  {
    id: 'flower-baby-pink-tulip',
    name: 'Baby Pink Tulip',
    category: 'Flowers',
    subCategory: 'Tulips',
    price: 120,
    image: '/studio/flowers/baby-pink-tulip.png',
  },
  {
    id: 'flower-blue-calla-lily',
    name: 'Blue Calla Lily',
    category: 'Flowers',
    subCategory: 'Lilies',
    price: 150,
    image: '/studio/flowers/blue-calla-lily.png',
  },
  {
    id: 'flower-classic-white-daisy',
    name: 'Classic White Daisy',
    category: 'Flowers',
    subCategory: 'Daisies',
    price: 110,
    image: '/studio/flowers/classic-white-daisy.png',
  },
  {
    id: 'flower-crimson-rose',
    name: 'Crimson Rose',
    category: 'Flowers',
    subCategory: 'Roses',
    price: 160,
    image: '/studio/flowers/crimson-rose.png',
  },
  {
    id: 'flower-lavender-sprig',
    name: 'Lavender Sprig',
    category: 'Flowers',
    subCategory: 'Lavender',
    price: 130,
    image: '/studio/flowers/lavender-sprig.png',
  },

  // Wrappers (5)
  {
    id: 'wrapper-champagne-beige',
    name: 'Champagne Beige',
    category: 'Wrappers',
    subCategory: 'Classic',
    price: 100,
    image: '/studio/wrappers/champagne-beige.png',
  },
  {
    id: 'wrapper-dusty-rose',
    name: 'Dusty Rose',
    category: 'Wrappers',
    subCategory: 'Pastel',
    price: 100,
    image: '/studio/wrappers/dusty-rose.png',
  },
  {
    id: 'wrapper-lavender-mist',
    name: 'Lavender Mist',
    category: 'Wrappers',
    subCategory: 'Pastel',
    price: 100,
    image: '/studio/wrappers/lavender-mist.png',
  },
  {
    id: 'wrapper-pearl-white',
    name: 'Pearl White',
    category: 'Wrappers',
    subCategory: 'Classic',
    price: 100,
    image: '/studio/wrappers/pearl-white.png',
  },
  {
    id: 'wrapper-sage-green',
    name: 'Sage Green',
    category: 'Wrappers',
    subCategory: 'Sage',
    price: 100,
    image: '/studio/wrappers/sage-green.png',
  },

  // Ribbons (5)
  {
    id: 'ribbon-burgundy',
    name: 'Burgundy Ribbon',
    category: 'Ribbons',
    subCategory: 'Burgundy',
    price: 50,
    image: '/studio/ribbons/burgundy-ribbon.png',
  },
  {
    id: 'ribbon-lavender',
    name: 'Lavender Ribbon',
    category: 'Ribbons',
    subCategory: 'Lavender',
    price: 50,
    image: '/studio/ribbons/lavender-ribbon.png',
  },
  {
    id: 'ribbon-pink',
    name: 'Blush Pink Ribbon',
    category: 'Ribbons',
    subCategory: 'Pink',
    price: 50,
    image: '/studio/ribbons/blush-pink-ribbon.png',
  },
  {
    id: 'ribbon-ivory',
    name: 'Ivory Ribbon',
    category: 'Ribbons',
    subCategory: 'Ivory',
    price: 50,
    image: '/studio/ribbons/ivory-ribbon.png',
  },
  {
    id: 'ribbon-sage-green',
    name: 'Sage Green Ribbon',
    category: 'Ribbons',
    subCategory: 'Sage',
    price: 50,
    image: '/studio/ribbons/sage-green-ribbon.png',
  },

  // Accessories (5)
  {
    id: 'acc-birthday-card',
    name: 'Birthday Card',
    category: 'Accessories',
    subCategory: 'Cards',
    price: 40,
    image: '/studio/accessories/birthday-card.png',
  },
  {
    id: 'acc-heart-card',
    name: 'Heart Card',
    category: 'Accessories',
    subCategory: 'Cards',
    price: 40,
    image: '/studio/accessories/heart-card.png',
  },
  {
    id: 'acc-kraft-card',
    name: 'Kraft Message Card',
    category: 'Accessories',
    subCategory: 'Cards',
    price: 40,
    image: '/studio/accessories/kraft-message-card.png',
  },
  {
    id: 'acc-tulip-card',
    name: 'Tulip Card',
    category: 'Accessories',
    subCategory: 'Cards',
    price: 40,
    image: '/studio/accessories/tulip-card.png',
  },
  {
    id: 'acc-teddy-bear',
    name: 'Mini Teddy Charm',
    category: 'Accessories',
    subCategory: 'Add-ons',
    price: 150,
    image: '/studio/accessories/mini-teddy-charm.png',
  },
];
