import { CollectionsHero } from '@/features/collections/components/CollectionsHero';
import { CategoryNavigation } from '@/features/collections/components/CategoryNavigation';
import { FeaturedCollectionBanner } from '@/features/collections/components/FeaturedCollectionBanner';
import { AllCollectionsGrid } from '@/features/collections/components/AllCollectionsGrid';
import { CustomOrderCTA } from '@/features/collections/components/CustomOrderCTA';

export function CollectionsPage() {
  return (
    <>
      <CollectionsHero />
      <CategoryNavigation />
      <FeaturedCollectionBanner />
      <AllCollectionsGrid />
      <CustomOrderCTA />
    </>
  );
}
