import { CustomCreationsHero } from '@/features/custom-creations/components/CustomCreationsHero';
import { WhatCanBeCustomised } from '@/features/custom-creations/components/WhatCanBeCustomised';
import { HowItWorks } from '@/features/custom-creations/components/HowItWorks';
import { InspirationGallery } from '@/features/custom-creations/components/InspirationGallery';
import { CustomGiftForm } from '@/features/custom-creations/components/CustomGiftForm';
import { CustomCreationsFinalCTA } from '@/features/custom-creations/components/CustomCreationsFinalCTA';

export function CustomCreationsPage() {
  return (
    <>
      <CustomCreationsHero />
      <WhatCanBeCustomised />
      <HowItWorks />
      <InspirationGallery />
      <CustomGiftForm />
      <CustomCreationsFinalCTA />
    </>
  );
}
