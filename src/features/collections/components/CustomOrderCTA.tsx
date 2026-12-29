import { ButtonLink } from '@/components/ui/Button';
import { useSiteContent } from '@/hooks/useSiteContent';

export function CustomOrderCTA() {
  const { content: collections, isLoading } = useSiteContent('collections');

  return (
    <section className="border-t border-border-subtle bg-surface-sage py-14 sm:py-18 lg:py-22">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
            {collections.customCtaHeading}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            {collections.customCtaDescription}
          </p>
          <div className="mt-8">
            <ButtonLink to="/custom-creations" variant="primary">
              Explore Custom Creations
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
