export interface BouquetStoryStage {
  id: string;
  number: string;
  stepLabel: string;
  leftTitle: string;
  leftDescription: string;
  rightLabel: string;
  rightTitle: string;
  rightDescription: string;
  showFeatures?: boolean;
  showCTA?: boolean;
}

export const STUDIO_FEATURES = [
  {
    id: 'flowers',
    title: 'Choose your flowers',
    description: 'Pick from a variety of handmade crochet blooms.',
  },
  {
    id: 'colours',
    title: 'Customise colours',
    description: 'Match your style, palette, or a special occasion.',
  },
  {
    id: 'arrange',
    title: 'Arrange your bouquet',
    description: 'Build your keepsake your way inside NEK Studio.',
  },
];

export const BOUQUET_STORY_STAGES: BouquetStoryStage[] = [
  {
    id: 'complete-start',
    number: '01 / 08',
    stepLabel: 'Bouquet',
    leftTitle: "You're the creator.",
    leftDescription:
      'NEK Studio lets you design personalised crochet bouquets tailored to the moments that matter most.',
    rightLabel: 'The Complete Bouquet',
    rightTitle: 'A custom gift, made by you.',
    rightDescription:
      'Flowers, colours, wrapping and finishing details can all be personalised to create something truly yours.',
    showFeatures: true,
  },
  {
    id: 'sunflowers',
    number: '02 / 08',
    stepLabel: 'Sunflowers',
    leftTitle: 'Choose your favourite blooms.',
    leftDescription:
      'Select the flower types you love most to begin building a meaningful, personal bouquet.',
    rightLabel: 'The Sunflowers',
    rightTitle: 'Bright, cheerful and everlasting.',
    rightDescription:
      'Two handcrafted golden-orange crochet sunflowers bring warmth, texture, and joyful presence.',
  },
  {
    id: 'rose',
    number: '03 / 08',
    stepLabel: 'Rose',
    leftTitle: 'Add a statement flower.',
    leftDescription:
      'Choose a standout focal bloom to anchor the bouquet and reflect the emotion of your gift.',
    rightLabel: 'The Rose',
    rightTitle: 'A timeless symbol of love and care.',
    rightDescription:
      'Layered deep-red crochet petals coiled around a spiral centre form an unforgettable focal piece.',
  },
  {
    id: 'daisies',
    number: '04 / 08',
    stepLabel: 'Daisies',
    leftTitle: 'Mix and match.',
    leftDescription:
      'Combine different blooms and delicate accents to craft a balanced, one-of-a-kind arrangement.',
    rightLabel: 'The Daisies',
    rightTitle: 'Small, sweet and full of charm.',
    rightDescription:
      'Playful white crochet daisies with bright yellow centres soften and lift the entire bouquet.',
  },
  {
    id: 'leaves',
    number: '05 / 08',
    stepLabel: 'Leaves',
    leftTitle: 'Shape your bouquet.',
    leftDescription:
      'Arrange greenery and stems carefully to give your composition natural depth and structure.',
    rightLabel: 'The Leaves & Stems',
    rightTitle: 'The perfect base that brings it all together.',
    rightDescription:
      'Dark botanical-green crochet leaves and curved stems frame every bloom effortlessly.',
  },
  {
    id: 'wrapper',
    number: '06 / 08',
    stepLabel: 'Wrapper',
    leftTitle: 'Choose your wrapping.',
    leftDescription:
      'Select a presentation style that complements your colours and matches the occasion.',
    rightLabel: 'The Wrapper',
    rightTitle: 'A premium wrap that adds elegance.',
    rightDescription:
      'Folded matte-black paper edged in gold with sheer silver organza mesh elevates every detail.',
  },
  {
    id: 'ribbon',
    number: '07 / 08',
    stepLabel: 'Ribbon',
    leftTitle: 'Add the finishing touch.',
    leftDescription:
      'Personalise the final presentation details for a gift ready to be treasured.',
    rightLabel: 'The Ribbon',
    rightTitle: 'The final touch of beauty.',
    rightDescription:
      'A gathered silver-white organza bow ties the bouquet together with softness and grace.',
  },
  {
    id: 'complete-end',
    number: '08 / 08',
    stepLabel: 'Complete',
    leftTitle: 'Your creativity, beautifully made.',
    leftDescription:
      'Every bloom, shade, fold, and ribbon comes together into one personalised keepsake handcrafted just for you.',
    rightLabel: 'Your Final Bouquet',
    rightTitle: 'Every detail comes together to create something special.',
    rightDescription:
      'Ready to gift, display, and hold onto long after ordinary flowers fade.',
    showCTA: true,
  },
];
