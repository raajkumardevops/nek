import { OurStoryHero } from '@/features/our-story/components/OurStoryHero';
import { StoryBehindNEK } from '@/features/our-story/components/StoryBehindNEK';
import { OurPhilosophy } from '@/features/our-story/components/OurPhilosophy';
import { BeautyOfHandmade } from '@/features/our-story/components/BeautyOfHandmade';
import { WhatMakesNEKSpecial } from '@/features/our-story/components/WhatMakesNEKSpecial';
import { OurStoryFinalCTA } from '@/features/our-story/components/OurStoryFinalCTA';

export function OurStoryPage() {
  return (
    <>
      <OurStoryHero />
      <StoryBehindNEK />
      <OurPhilosophy />
      <BeautyOfHandmade />
      <WhatMakesNEKSpecial />
      <OurStoryFinalCTA />
    </>
  );
}
