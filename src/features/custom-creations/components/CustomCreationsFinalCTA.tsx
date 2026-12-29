import { ButtonLink } from '@/components/ui/Button';
import { useSiteContent } from '@/hooks/useSiteContent';

export function CustomCreationsFinalCTA() {
  const { content: custom, isLoading } = useSiteContent('custom_creations');

  return (
    <section className="border-t border-border-subtle bg-surface-sage py-14 sm:py-18">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-medium text-charcoal sm:text-4xl">
            {custom.finalCtaHeading}
          </h2>
          <p className="mt-3 text-base text-muted">
            {custom.finalCtaDescription}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/collections" variant="primary">
              Explore Collections
            </ButtonLink>
            <ButtonLink to="/contact" variant="secondary">
              Contact NEK
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
