import { ButtonLink } from '@/components/ui/Button';
import { useSiteContent } from '@/hooks/useSiteContent';

export function OurStoryHero() {
  const { content: story, isLoading } = useSiteContent('our_story');

  return (
    <section className="bg-ivory-cream py-12 sm:py-16 lg:py-20">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-warm-taupe">
              {story.heroEyebrow}
            </p>
            <h1 className="mt-3 font-heading text-4xl font-medium leading-tight text-charcoal sm:text-5xl">
              {story.heroHeading}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              {story.heroDescription}
            </p>
            <div className="mt-8">
              <ButtonLink to="/collections" variant="primary">
                Explore Our Collections
              </ButtonLink>
            </div>
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-border-subtle bg-dusty-rose/35 p-6 sm:p-10">
            {story.heroImage ? (
              <img
                src={story.heroImage}
                alt="NEK handcrafted keepsake bouquet"
                className="max-h-80 w-full object-contain sm:max-h-96"
              />
            ) : (
              <span className="font-heading text-2xl text-warm-taupe">
                Our Story
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
