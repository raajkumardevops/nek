import { useEffect, useState } from 'react';
import { ProductCard } from '@/components/ui/ProductCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  fetchActiveProducts,
  formatAvailabilityLabel,
  getPrimaryProductImage,
  type DbProduct,
} from '@/services/catalogueService';

export function BestSellers() {
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        let data = await fetchActiveProducts({ featuredOnly: true, limit: 6 });
        if (data.length === 0) {
          data = await fetchActiveProducts({ limit: 6 });
        }
        if (active) setProducts(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load products.'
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
  }, []);

  return (
    <section className="border-t border-border-subtle bg-ivory-cream py-14 sm:py-18 lg:py-22">
      <div className="nek-container">
        <SectionHeading
          eyebrow="Best Sellers"
          title="Made to Be Remembered"
          description="Explore our favourite handmade creations."
        />

        {loading ? (
          <p className="mt-10 text-center text-sm text-muted">
            Loading creations...
          </p>
        ) : error ? (
          <p className="mt-10 text-center text-sm text-red-700">{error}</p>
        ) : products.length === 0 ? (
          <p className="mt-10 text-center text-sm text-muted">
            No products are published yet. Add active products in the Admin
            Dashboard.
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                name={product.name}
                description={product.description ?? ''}
                image={getPrimaryProductImage(product)}
                slug={product.slug}
                price={product.price ?? undefined}
                availability={formatAvailabilityLabel(product.availability)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
