import { CollectionBreadcrumb } from './CollectionBreadcrumb';

interface CollectionDetailsHeroProps {
  title: string;
  description: string;
  bannerImage?: string;
  productCount: number;
}

export function CollectionDetailsHero({
  title,
  description,
  bannerImage,
  productCount,
}: CollectionDetailsHeroProps) {
  return (
    <section className="bg-ivory-cream py-10 sm:py-14 lg:py-18">
      <div className="nek-container">
        <CollectionBreadcrumb collectionTitle={title} />

        <div className="mt-6 grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-warm-taupe">
              NEK Collection
            </p>
            <h1 className="mt-3 font-heading text-4xl font-medium leading-tight text-charcoal sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              {description}
            </p>
            <p className="mt-4 text-sm font-medium text-charcoal">
              {productCount} {productCount === 1 ? 'creation' : 'creations'} available
            </p>
          </div>

          <div className="flex aspect-4/3 items-center justify-center rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
            {bannerImage ? (
              <img
                src={bannerImage}
                alt={title}
                className="h-full max-h-72 w-full object-contain"
              />
            ) : (
              <div className="text-center">
                <p className="font-heading text-2xl text-warm-taupe">{title}</p>
                <p className="mt-1 text-xs text-muted">
                  Collection photography coming soon
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
