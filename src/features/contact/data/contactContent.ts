export interface HelpCategory {
  id: string;
  title: string;
  description: string;
}

export const NEK_INSTAGRAM_URL =
  'https://www.instagram.com/neverendingkeepsake/';

export const NEK_INSTAGRAM_HANDLE = '@neverendingkeepsake';

export const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: 'product-questions',
    title: 'Product Questions',
    description:
      'Ask about our handmade crochet bouquets, availability, and keepsake details.',
  },
  {
    id: 'custom-gifts',
    title: 'Custom Gifts',
    description:
      'Share your ideas for a personalised creation tailored to your occasion.',
  },
  {
    id: 'general-support',
    title: 'General Support',
    description:
      'Get help with ordering steps, gifting advice, or any other questions.',
  },
];
