export interface PhilosophyItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface SpecialPoint {
  id: string;
  title: string;
  description: string;
}

export const OUR_STORY_HERO_IMAGE =
  '/images/products/Crocheted%20Never-Ending%20Keepsake%20Bouquet.png';

export const STORY_BEHIND_IMAGE =
  '/images/products/Crocheted%20Pink%20and%20Cream%20Keepsake%20Bouquet.png';

export const HANDMADE_BEAUTY_IMAGE =
  '/images/products/Crocheted%20Lavender%20Tulip%20Keepsake%20Bouquet.png';

export const PHILOSOPHY_ITEMS: PhilosophyItem[] = [
  {
    id: 'handmade-with-love',
    number: '01',
    title: 'Handmade With Love',
    description:
      'Every creation reflects care, patience and attention to detail.',
  },
  {
    id: 'memories-that-last',
    number: '02',
    title: 'Memories That Last',
    description: 'Gifts designed to become meaningful keepsakes.',
  },
  {
    id: 'personalised-for-you',
    number: '03',
    title: 'Personalised For You',
    description:
      'Every special moment deserves a thoughtful personal touch.',
  },
];

export const HANDMADE_HIGHLIGHTS: string[] = [
  'Handmade craftsmanship shaped with care.',
  'Thoughtful detailing in every petal, ribbon, and finish.',
  'Personalisation tailored to your colours and occasion.',
  'Keepsakes meant to hold lasting memories.',
];

export const SPECIAL_POINTS: SpecialPoint[] = [
  {
    id: 'handmade-floral-gifting',
    title: 'Handmade Floral Gifting',
    description:
      'Crochet bouquets and floral arrangements crafted to stay part of your space.',
  },
  {
    id: 'personalised-keepsakes',
    title: 'Personalised Keepsakes',
    description:
      'Customisable colours, charms, keychains, and gift notes made for your recipient.',
  },
  {
    id: 'thoughtful-experiences',
    title: 'Thoughtful Gifting Experiences',
    description:
      'Direct, personal communication to help shape the right gift for your moment.',
  },
  {
    id: 'meaningful-occasions',
    title: 'Unique Designs for Meaningful Occasions',
    description:
      'Created for birthdays, anniversaries, friendships, and celebrations.',
  },
];
