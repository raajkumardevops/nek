import { ProductCard } from '@/components/ui/ProductCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { CollectionProductItem } from '@/features/collections/data/collectionDetailsData';

interface RelatedProductsProps {
  products: CollectionProductItem[];
}

export function RelatedProducts({ products }: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-border-subtle bg-surface py-14 sm:py-18">
      <div className="nek-container">
        <SectionHeading
          eyebrow="Explore More"
          title="You May Also Love"
        />

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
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
      </div>
    </section>
  );
}
