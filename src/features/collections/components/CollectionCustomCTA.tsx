import { ButtonLink } from '@/components/ui/Button';

export function CollectionCustomCTA() {
  return (
    <section className="border-t border-border-subtle bg-surface-sage py-14 sm:py-18 lg:py-22">
      <div className="nek-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
            Looking for Something More Personal?
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Create a bouquet that reflects your story, your colours and your
            special moments.
          </p>
          <div className="mt-8">
            <ButtonLink to="/custom-creations" variant="primary">
              Create Your Own
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
