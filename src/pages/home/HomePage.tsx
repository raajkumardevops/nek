import { HeroSection } from '@/features/home/components/HeroSection';
import { SunflowerStorySection } from '@/features/home/components/SunflowerStorySection';
import { FeaturedCollections } from '@/features/home/components/FeaturedCollections';
import { BestSellers } from '@/features/home/components/BestSellers';
import { BrandStory } from '@/features/home/components/BrandStory';
import { CustomCreations } from '@/features/home/components/CustomCreations';
import { WhyChooseNEK } from '@/features/home/components/WhyChooseNEK';
import { InstagramGallery } from '@/features/home/components/InstagramGallery';
import { FinalCTA } from '@/features/home/components/FinalCTA';

export function HomePage() {
  return (
    <>
      <HeroSection />
      <SunflowerStorySection />
      <FeaturedCollections />
      <BestSellers />
      <BrandStory />
      <CustomCreations />
      <WhyChooseNEK />
      <InstagramGallery />
      <FinalCTA />
    </>
  );
}
