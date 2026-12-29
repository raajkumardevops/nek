import { ProductCard } from '@/components/ui/ProductCard';
import { Button, ButtonLink } from '@/components/ui/Button';
import type { CollectionProductItem } from '@/features/collections/data/collectionDetailsData';

interface CollectionProductGridProps {
  products: CollectionProductItem[];
  hasProductsInCollection: boolean;
  onClearFilters: () => void;
}

export function CollectionProductGrid({
  products,
  hasProductsInCollection,
  onClearFilters,
}: CollectionProductGridProps) {
  if (!hasProductsInCollection) {
    return (
      <div className="mt-10 rounded-2xl border border-border-subtle bg-surface p-8 text-center sm:p-12">
        <h2 className="font-heading text-2xl font-medium text-charcoal sm:text-3xl">
          Creations Coming Soon
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          We are preparing items for this collection. In the meantime, you can
          explore our other collections or request a custom creation.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/collections" variant="secondary">
            All Collections
          </ButtonLink>
          <ButtonLink to="/custom-creations" variant="primary">
            Custom Creations
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-border-subtle bg-surface p-8 text-center">
        <p className="text-base text-muted">
          No products match the selected filter.
        </p>
        <div className="mt-4">
          <Button variant="secondary" onClick={onClearFilters}>
            Clear Filters
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          name={product.name}
          description={product.description}
          image={product.image}
          slug={product.slug}
          price={product.price}
          availability={product.availability}
        />
      ))}
    </div>
  );
}
