import { HeroSection } from '@/features/home/components/HeroSection';
import { SunflowerStorySection } from '@/features/home/components/SunflowerStorySection';
import { FeaturedCollections } from '@/features/home/components/FeaturedCollections';
import { BestSellers } from '@/features/home/components/BestSellers';
import { BrandStory } from '@/features/home/components/BrandStory';
import { FAQSection } from '@/features/home/components/FAQSection';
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
      <FAQSection />
      <InstagramGallery />
      <FinalCTA />
    </>
  );
}
