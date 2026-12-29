import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import type { CollectionProductItem } from '@/features/collections/data/collectionDetailsData';
import { ProductBreadcrumb } from '@/features/products/components/ProductBreadcrumb';
import { ProductCustomisation } from '@/features/products/components/ProductCustomisation';
import { ProductEnquiryCTA } from '@/features/products/components/ProductEnquiryCTA';
import { ProductGallery } from '@/features/products/components/ProductGallery';
import { ProductInformation } from '@/features/products/components/ProductInformation';
import { RelatedProducts } from '@/features/products/components/RelatedProducts';
import {
  fetchActiveProductBySlug,
  fetchActiveProducts,
  formatAvailabilityLabel,
  getPrimaryProductImage,
  type DbProduct,
} from '@/services/catalogueService';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<DbProduct | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<
    CollectionProductItem[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [customErrors, setCustomErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setCustomValues({});
    setCustomErrors({});
    window.scrollTo({ top: 0, behavior: 'auto' });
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
        const found = await fetchActiveProductBySlug(slug!);
        if (!active) return;
        setProduct(found);

        if (found) {
          const peers = await fetchActiveProducts({
            categoryId: found.category_id,
            limit: 5,
          });
          if (!active) return;
          const mapped = peers
            .filter((p) => p.slug !== found.slug)
            .slice(0, 4)
            .map((p, idx) => ({
              id: p.id,
              slug: p.slug,
              name: p.name,
              description: p.description ?? '',
              image: getPrimaryProductImage(p),
              availability:
                formatAvailabilityLabel(p.availability) === 'In Stock'
                  ? ('In Stock' as const)
                  : ('Made to Order' as const),
              price: p.price ?? undefined,
              featuredOrder: idx,
              newestOrder: idx,
            }));
          setRelatedProducts(mapped);
        } else {
          setRelatedProducts([]);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load product.'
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

  if (loading) {
    return (
      <section className="py-16 sm:py-20">
        <div className="nek-container text-center text-sm text-muted">
          Loading product...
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

  if (!product) {
    return (
      <section className="py-16 sm:py-20">
        <div className="nek-container">
          <div className="mx-auto max-w-xl rounded-2xl border border-border-subtle bg-surface p-8 text-center sm:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-warm-taupe">
              Product Not Found
            </p>
            <h1 className="mt-3 font-heading text-3xl font-medium text-charcoal sm:text-4xl">
              We Couldn&apos;t Find That Creation
            </h1>
            <p className="mt-3 text-base text-muted">
              The product you requested does not exist or may no longer be
              available.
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

  const images =
    product.product_images && product.product_images.length > 0
      ? product.product_images.map((img) => img.image_url)
      : [];

  return (
    <>
      <section className="bg-ivory-cream py-8 sm:py-12 lg:py-16">
        <div className="nek-container">
          <ProductBreadcrumb
            collectionSlug={product.categories?.slug ?? 'collections'}
            collectionTitle={product.categories?.name ?? 'Collections'}
            productName={product.name}
          />

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
            <ProductGallery images={images} productName={product.name} />

            <div>
              <ProductInformation
                name={product.name}
                collectionTitle={product.categories?.name ?? 'Collection'}
                description={product.description ?? ''}
                availability={formatAvailabilityLabel(product.availability)}
                price={product.price ?? undefined}
              />

              <ProductCustomisation
                options={product.customisation_options ?? []}
                values={customValues}
                errors={customErrors}
                onChange={(next) => {
                  setCustomValues(next);
                  setCustomErrors({});
                }}
              />

              <ProductEnquiryCTA
                productName={product.name}
                productSlug={product.slug}
                options={product.customisation_options ?? []}
                values={customValues}
                onValidationError={setCustomErrors}
              />
            </div>
          </div>
        </div>
      </section>

      <RelatedProducts products={relatedProducts} />

      <section className="border-t border-border-subtle bg-surface-sage py-12 sm:py-16">
        <div className="nek-container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-medium text-charcoal sm:text-4xl">
              Want Something Custom-Made?
            </h2>
            <p className="mt-3 text-base text-muted">
              Share your own colour palette or gifting idea and let us craft a
              bespoke keepsake for your occasion.
            </p>
            <div className="mt-6">
              <ButtonLink to="/custom-creations" variant="primary">
                Explore Custom Creations
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
