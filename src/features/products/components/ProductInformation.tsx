import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import { formatCurrencyPrice } from '@/services/settingsService';

interface ProductInformationProps {
  name: string;
  collectionTitle: string;
  description: string;
  availability: string;
  price?: number;
}

export function ProductInformation({
  name,
  collectionTitle,
  description,
  availability,
  price,
}: ProductInformationProps) {
  const { settings } = useBusinessSettings();

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="text-xs font-medium uppercase tracking-[0.16em] text-warm-taupe">
          {collectionTitle}
        </span>
        <span className="rounded-full bg-dusty-rose/70 px-3 py-0.5 text-xs font-medium text-charcoal">
          {availability}
        </span>
      </div>

      <h1 className="mt-3 font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl lg:text-5xl">
        {name}
      </h1>

      {typeof price === 'number' && (
        <p className="mt-3 text-xl font-semibold text-charcoal">
          {formatCurrencyPrice(price, settings.regional_settings)}
        </p>
      )}

      <p className="mt-4 text-base leading-relaxed text-muted">{description}</p>
    </div>
  );
}
