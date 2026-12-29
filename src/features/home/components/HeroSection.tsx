import { ButtonLink } from '@/components/ui/Button';
import { useSiteContent } from '@/hooks/useSiteContent';

export function HeroSection() {
  const { content: home, isLoading } = useSiteContent('home');

  return (
    <section className="bg-ivory-cream py-12 sm:py-16 lg:py-24">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Text Column */}
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-warm-taupe">
              {home.heroEyebrow}
            </p>
            <h1 className="mt-4 whitespace-pre-line font-heading text-4xl font-medium leading-[1.12] text-charcoal sm:text-5xl lg:text-6xl">
              {home.heroHeading}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              {home.heroDescription}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
              <ButtonLink to="/collections" variant="primary">
                Explore Collections
              </ButtonLink>
              <ButtonLink to="/custom-creations" variant="secondary">
                Custom Creations
              </ButtonLink>
            </div>
          </div>

          {/* Image Column */}
          <div className="flex items-center justify-center rounded-2xl border border-border-subtle bg-dusty-rose/40 p-6 sm:p-10">
            {home.heroImage ? (
              <img
                src={home.heroImage}
                alt="NEK handcrafted crochet keepsake bouquet"
                className="max-h-96 w-full object-contain sm:max-h-[28rem]"
              />
            ) : (
              <span className="font-heading text-2xl text-warm-taupe">NEK</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
