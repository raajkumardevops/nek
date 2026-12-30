import { useEffect, useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import { formatCurrencyPrice } from '@/services/settingsService';

export interface ProductCardProps {
  name: string;
  description: string;
  image?: string | null;
  slug: string;
  price?: number;
  availability?: string;
}

export function ProductCard({
  name,
  description,
  image,
  slug,
  price,
  availability,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const { settings } = useBusinessSettings();

  useEffect(() => {
    setImageError(false);
  }, [image]);

  const trimmedImage = image?.trim() ?? '';
  const showImage = trimmedImage.length > 0 && !imageError;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-colors hover:border-warm-taupe">
      <div className="flex aspect-4/5 items-center justify-center bg-ivory-cream/80 p-4 sm:p-6">
        {showImage ? (
          <img
            src={trimmedImage}
            alt={name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="text-center font-heading text-xl text-warm-taupe">
            {name}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
        <div>
          {availability && (
            <span className="mb-2 inline-block rounded-full bg-dusty-rose/60 px-2.5 py-0.5 text-[11px] font-semibold text-charcoal">
              {availability}
            </span>
          )}
          <h3 className="font-heading text-xl font-medium text-charcoal sm:text-2xl">
            {name}
          </h3>
          {typeof price === 'number' && (
            <p className="mt-1 text-sm font-semibold text-charcoal">
              {formatCurrencyPrice(price, settings.regional_settings)}
            </p>
          )}
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {description}
          </p>
        </div>

        <div className="mt-5">
          <ButtonLink
            to={`/product/${slug}`}
            variant="secondary"
            className="w-full text-sm"
          >
            View Details
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
