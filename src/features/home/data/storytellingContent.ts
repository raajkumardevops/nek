export interface StoryStage {
  number: string;
  label: string;
  heading: string;
  description: string;
  highlight: 'all' | 'petals' | 'centre' | 'calyx' | 'leaves-stem' | 'reassembled';
}

export const STORY_STAGES: StoryStage[] = [
  {
    number: '01 / 06',
    label: 'The Flower',
    heading: 'Every flower begins with a little love.',
    description:
      'Thoughtfully handcrafted, stitch by stitch, to create something that lasts.',
    highlight: 'all',
  },
  {
    number: '02 / 06',
    label: 'Crochet Petals',
    heading: 'Every petal, carefully crafted.',
    description:
      'Each petal is individually shaped with soft yarn and carefully arranged to create the natural beauty of a sunflower.',
    highlight: 'petals',
  },
  {
    number: '03 / 06',
    label: 'Flower Centre',
    heading: 'At the heart of every detail.',
    description:
      'The textured centre brings the sunflower together, with carefully crafted crochet stitches adding depth and character.',
    highlight: 'centre',
  },
  {
    number: '04 / 06',
    label: 'The Calyx',
    heading: 'A sturdy base beneath the bloom.',
    description:
      'A crocheted green calyx cradles the flower head, giving structure and a seamless handmade finish from every angle.',
    highlight: 'calyx',
  },
  {
    number: '05 / 06',
    label: 'Leaves and Stem',
    heading: 'Rooted in handmade beauty.',
    description:
      'From the delicate leaves to the carefully shaped stem, every element is made to complete the flower.',
    highlight: 'leaves-stem',
  },
  {
    number: '06 / 06',
    label: 'Complete Creation',
    heading: 'Made to bloom forever.',
    description:
      'Not just a flower. A little keepsake made to hold memories.',
    highlight: 'reassembled',
  },
];

export interface AnatomyCallout {
  id: 'petals' | 'centre' | 'calyx' | 'leaves' | 'stem';
  title: string;
  detail: string;
  stages: number[]; // Stage indices where this component is highlighted
}

export const ANATOMY_CALLOUTS: AnatomyCallout[] = [
  {
    id: 'petals',
    title: 'Petals',
    detail: 'Individually shaped with soft golden yarn.',
    stages: [1],
  },
  {
    id: 'centre',
    title: 'Centre',
    detail: 'Textured French-knot & puff stitches.',
    stages: [2],
  },
  {
    id: 'calyx',
    title: 'Calyx',
    detail: 'A sturdy crocheted base holding the bloom.',
    stages: [3],
  },
  {
    id: 'leaves',
    title: 'Leaves',
    detail: 'Organic curved leaves with central veins.',
    stages: [4],
  },
  {
    id: 'stem',
    title: 'Stem',
    detail: 'A seamless wrapped finish to complete the flower.',
    stages: [4],
  },
];
