import { useEffect, useState } from 'react';
import { CollectionCard } from '@/components/ui/CollectionCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  fetchActiveCategories,
  type DbCategory,
} from '@/services/catalogueService';

export function FeaturedCollections() {
  const [categories, setCategories] = useState<DbCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchActiveCategories()
      .then((data) => {
        if (!active) return;
        setCategories(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Unable to load collections.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="border-t border-border-subtle bg-surface py-14 sm:py-18 lg:py-22">
      <div className="nek-container">
        <SectionHeading
          eyebrow="Collections"
          title="Discover Our Collections"
          description="Little details, thoughtfully created to make every moment special."
        />

        {loading ? (
          <div
            className="mt-10 flex flex-wrap justify-center gap-6"
            aria-label="Loading collections"
          >
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
              >
                <div className="h-80 animate-pulse rounded-2xl border border-border-subtle bg-ivory-cream/70" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="mt-10 text-center text-sm text-muted">
            {error}
          </p>
        ) : categories.length === 0 ? (
          <p className="mt-10 text-center text-sm text-muted">
            Collections are being updated. Please check back soon.
          </p>
        ) : (
          <div className="mt-10 flex flex-wrap justify-center gap-6">
            {categories.map((category) => (
              <div
                key={category.id}
                className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
              >
                <CollectionCard
                  title={category.name}
                  description={category.description ?? ''}
                  image={category.banner_image_url ?? undefined}
                  to={`/collections/${category.slug}`}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
