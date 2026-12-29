import { ButtonLink } from '@/components/ui/Button';
import { useSiteContent } from '@/hooks/useSiteContent';

export function OurStoryFinalCTA() {
  const { content: story, isLoading } = useSiteContent('our_story');

  return (
    <section className="border-t border-border-subtle bg-surface-sage py-14 sm:py-18 lg:py-22">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
            {story.finalCtaHeading}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            {story.finalCtaDescription}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 sm:gap-4">
            <ButtonLink to="/collections" variant="primary">
              Explore Collections
            </ButtonLink>
            <ButtonLink to="/custom-creations" variant="secondary">
              Create a Custom Gift
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
