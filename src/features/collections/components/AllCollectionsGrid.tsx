import { useEffect, useState } from 'react';
import { CollectionCard } from '@/components/ui/CollectionCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  fetchActiveCategories,
  type DbCategory,
} from '@/services/catalogueService';

export function AllCollectionsGrid() {
  const [collections, setCollections] = useState<DbCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchActiveCategories()
      .then((data) => {
        if (active) setCollections(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load collections.'
          );
        }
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
          eyebrow="Browse Categories"
          title="Explore All Creations"
        />

        {loading ? (
          <p className="mt-10 text-center text-sm text-muted">
            Loading collections...
          </p>
        ) : error ? (
          <p className="mt-10 text-center text-sm text-red-700">{error}</p>
        ) : collections.length === 0 ? (
          <p className="mt-10 text-center text-sm text-muted">
            No active collections found yet.
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((collection) => (
              <CollectionCard
                key={collection.id}
                title={collection.name}
                description={collection.description ?? ''}
                image={collection.banner_image_url ?? undefined}
                to={`/collections/${collection.slug}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
