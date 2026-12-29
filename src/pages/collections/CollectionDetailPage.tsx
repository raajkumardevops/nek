import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { CollectionCustomCTA } from '@/features/collections/components/CollectionCustomCTA';
import { CollectionDetailsHero } from '@/features/collections/components/CollectionDetailsHero';
import { CollectionProductGrid } from '@/features/collections/components/CollectionProductGrid';
import {
  ProductToolbar,
  type AvailabilityFilter,
  type SortOption,
} from '@/features/collections/components/ProductToolbar';
import type { CollectionProductItem } from '@/features/collections/data/collectionDetailsData';
import {
  fetchActiveProducts,
  fetchCategoryBySlug,
  formatAvailabilityLabel,
  getPrimaryProductImage,
  type DbCategory,
  type DbProduct,
} from '@/services/catalogueService';

function mapDbProductToCardItem(
  product: DbProduct,
  index: number
): CollectionProductItem {
  const label = formatAvailabilityLabel(product.availability);
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description ?? '',
    image: getPrimaryProductImage(product),
    availability: label === 'In Stock' ? 'In Stock' : 'Made to Order',
    price: product.price ?? undefined,
    featuredOrder: product.is_featured ? index : index + 100,
    newestOrder: new Date(product.created_at).getTime(),
  };
}

export function CollectionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<DbCategory | null>(null);
  const [products, setProducts] = useState<CollectionProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [availabilityFilter, setAvailabilityFilter] =
    useState<AvailabilityFilter>('all');

  useEffect(() => {
    setSortBy('featured');
    setAvailabilityFilter('all');
  }, [slug]);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const cat = await fetchCategoryBySlug(slug!);
        if (!active) return;
        setCategory(cat);
        if (cat) {
          const prods = await fetchActiveProducts({ categoryId: cat.id });
          if (!active) return;
          setProducts(prods.map(mapDbProductToCardItem));
        } else {
          setProducts([]);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load collection.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  const filteredProducts = useMemo(() => {
    const filtered =
      availabilityFilter === 'all'
        ? [...products]
        : products.filter((item) => item.availability === availabilityFilter);

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return (a.price ?? 0) - (b.price ?? 0);
        case 'price-desc':
          return (b.price ?? 0) - (a.price ?? 0);
        case 'newest':
          return b.newestOrder - a.newestOrder;
        case 'featured':
        default:
          return a.featuredOrder - b.featuredOrder;
      }
    });

    return filtered;
  }, [products, availabilityFilter, sortBy]);

  const handleClearFilters = () => {
    setSortBy('featured');
    setAvailabilityFilter('all');
  };

  if (loading) {
    return (
      <section className="py-16 sm:py-20">
        <div className="nek-container text-center text-sm text-muted">
          Loading collection...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 sm:py-20">
        <div className="nek-container text-center text-sm text-red-700">
          {error}
        </div>
      </section>
    );
  }

  if (!category) {
    return (
      <section className="py-16 sm:py-20">
        <div className="nek-container">
          <div className="mx-auto max-w-xl rounded-2xl border border-border-subtle bg-surface p-8 text-center sm:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-warm-taupe">
              Collection Not Found
            </p>
            <h1 className="mt-3 font-heading text-3xl font-medium text-charcoal sm:text-4xl">
              We Couldn&apos;t Find That Collection
            </h1>
            <p className="mt-3 text-base text-muted">
              The collection you requested does not exist or is currently
              unavailable.
            </p>
            <div className="mt-6">
              <ButtonLink to="/collections" variant="primary">
                &larr; Back to Collections
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <CollectionDetailsHero
        title={category.name}
        description={category.description ?? ''}
        bannerImage={category.banner_image_url ?? undefined}
        productCount={products.length}
      />

      <section className="border-t border-border-subtle bg-ivory-cream py-12 sm:py-16">
        <div className="nek-container">
          {products.length > 0 && (
            <ProductToolbar
              totalCount={products.length}
              filteredCount={filteredProducts.length}
              sortBy={sortBy}
              onSortChange={setSortBy}
              availabilityFilter={availabilityFilter}
              onAvailabilityChange={setAvailabilityFilter}
              onClearFilters={handleClearFilters}
            />
          )}

          <CollectionProductGrid
            products={filteredProducts}
            hasProductsInCollection={products.length > 0}
            onClearFilters={handleClearFilters}
          />
        </div>
      </section>

      <CollectionCustomCTA />
    </>
  );
}
