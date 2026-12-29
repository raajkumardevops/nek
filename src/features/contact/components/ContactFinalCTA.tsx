import { ButtonLink } from '@/components/ui/Button';
import { useSiteContent } from '@/hooks/useSiteContent';

export function ContactFinalCTA() {
  const { content: contact, isLoading } = useSiteContent('contact');

  return (
    <section className="border-t border-border-subtle bg-surface-sage py-14 sm:py-18">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-medium text-charcoal sm:text-4xl">
            {contact.finalCtaHeading}
          </h2>
          <p className="mt-3 text-base text-muted">
            {contact.finalCtaDescription}
          </p>
          <div className="mt-7">
            <ButtonLink to="/collections" variant="primary">
              Explore Collections
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
