export interface CustomisationCategory {
  id: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface InspirationItem {
  id: string;
  title: string;
  image: string;
}

export const CUSTOM_HERO_IMAGE =
  '/images/products/Crocheted%20Lavender%20Rose%20Bouquet.png';

export const CUSTOMISATION_CATEGORIES: CustomisationCategory[] = [
  {
    id: 'flower-type',
    title: 'Flower Type',
    description:
      'Choose from roses, tulips, lilies, sunflowers, daisies, or mixed floral arrangements.',
  },
  {
    id: 'flower-colours',
    title: 'Flower Colours',
    description:
      'Select soft pastels, warm neutrals, or vibrant tones to match your occasion.',
  },
  {
    id: 'bouquet-size',
    title: 'Bouquet Size',
    description:
      'From petite single-stem keepsakes to full, abundant gifting bouquets.',
  },
  {
    id: 'ribbon-wrapping',
    title: 'Ribbon & Wrapping',
    description:
      'Coordinate wrapping paper and ribbon finishes to complement your blooms.',
  },
  {
    id: 'personalised-message',
    title: 'Personalised Message',
    description:
      'Include a heartfelt note or custom gift tag for the recipient.',
  },
  {
    id: 'gift-addons',
    title: 'Special Gift Add-ons',
    description:
      'Pair your bouquet with charms, keychains, or thoughtful keepsake accents.',
  },
];

export const HOW_IT_WORKS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Share Your Idea',
    description:
      'Tell us about the occasion, preferred colours, and the kind of keepsake you have in mind.',
  },
  {
    step: '02',
    title: 'Discuss Your Preferences',
    description:
      'We review your request together and refine the floral style, size, and wrapping details.',
  },
  {
    step: '03',
    title: 'Confirm Design & Details',
    description:
      'Once everything feels right, we finalise the design and preparation timeline.',
  },
  {
    step: '04',
    title: 'Receive Your Keepsake',
    description:
      'Your handmade creation is carefully crafted and prepared for gifting.',
  },
];

export const INSPIRATION_GALLERY: InspirationItem[] = [
  {
    id: 'insp-1',
    title: 'Never-Ending Keepsake Bouquet',
    image:
      '/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png',
  },
  {
    id: 'insp-2',
    title: 'Pink Lily Romance',
    image:
      '/images/products/Crocheted%20Pink%20Lily%20Bouquet%20with%20NEK%20Tag.png',
  },
  {
    id: 'insp-3',
    title: 'Lavender Tulips',
    image:
      '/images/products/Crocheted%20Lavender%20Tulip%20Keepsake%20Bouquet.png',
  },
  {
    id: 'insp-4',
    title: 'Royal Romance',
    image:
      '/images/products/Crocheted%20Roses%20with%20Burgundy%20Ribbon%20Bouquet.png',
  },
];
