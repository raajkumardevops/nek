import { Link } from 'react-router-dom';
import { COLLECTION_CATEGORIES } from '@/features/collections/data/collectionsContent';

export function CategoryNavigation() {
  return (
    <section
      aria-label="Collection categories"
      className="border-t border-border-subtle bg-surface py-10 sm:py-12"
    >
      <div className="nek-container">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COLLECTION_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={category.to}
              className="group flex items-center gap-4 rounded-2xl border border-border-subtle bg-ivory-cream p-4 transition-colors hover:border-warm-taupe"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-surface p-2">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.title}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="font-heading text-lg text-warm-taupe">
                    {category.title.charAt(0)}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <h2 className="font-heading text-xl font-medium text-charcoal group-hover:text-warm-taupe">
                  {category.title}
                </h2>
                <p className="mt-0.5 truncate text-xs text-muted">
                  Explore &rarr;
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
