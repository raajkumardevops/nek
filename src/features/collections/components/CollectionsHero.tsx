import { useSiteContent } from '@/hooks/useSiteContent';

export function CollectionsHero() {
  const { content: collections, isLoading } = useSiteContent('collections');

  return (
    <section className="bg-ivory-cream py-12 sm:py-16 lg:py-20">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-warm-taupe">
            {collections.heroEyebrow}
          </p>
          <h1 className="mt-3 font-heading text-4xl font-medium leading-tight text-charcoal sm:text-5xl">
            {collections.heroHeading}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            {collections.heroDescription}
          </p>
        </div>
      </div>
    </section>
  );
}
