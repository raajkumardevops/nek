import { ButtonLink } from '@/components/ui/Button';
import { useSiteContent } from '@/hooks/useSiteContent';

export function CustomCreations() {
  const { content: home, isLoading } = useSiteContent('home');

  return (
    <section className="border-t border-border-subtle bg-dusty-rose/35 py-14 sm:py-18 lg:py-22">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-warm-taupe">
              {home.customEyebrow}
            </p>
            <h2 className="mt-2 font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
              {home.customHeading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {home.customDescription}
            </p>
            <div className="mt-7">
              <ButtonLink to="/custom-creations" variant="primary">
                Create Your Own
              </ButtonLink>
            </div>
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-border-subtle bg-ivory-cream p-6 sm:p-10">
            {home.customImage ? (
              <img
                src={home.customImage}
                alt="Customisable lavender rose crochet bouquet"
                loading="lazy"
                className="max-h-80 w-full object-contain sm:max-h-96"
              />
            ) : (
              <span className="font-heading text-2xl text-warm-taupe">
                Custom Creations
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
