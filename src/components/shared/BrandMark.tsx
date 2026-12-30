import { useEffect, useState } from 'react';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';

interface BrandMarkProps {
  className?: string;
  variant?: 'dark' | 'light';
  size?: 'default' | 'lg';
  showSubtitle?: boolean;
  subtitleAlwaysVisible?: boolean;
}

/**
 * Renders the NEK brand emblem cropped cleanly into a circle (removing outer JPEG background)
 * paired with the editorial NEK wordmark. Adapts for light surfaces ('dark') and the
 * Deep Botanical footer ('light').
 */
export function BrandMark({
  className = '',
  variant = 'dark',
  size = 'default',
  showSubtitle = true,
  subtitleAlwaysVisible = false,
}: BrandMarkProps) {
  const { settings } = useBusinessSettings();
  const logoUrl = settings.business_profile.businessLogoUrl?.trim() ?? '';
  const businessName =
    settings.business_profile.businessName || 'NEK – Never Ending Keepsake';

  const [imageUnavailable, setImageUnavailable] = useState(false);

  useEffect(() => {
    setImageUnavailable(false);
  }, [logoUrl]);

  const isLight = variant === 'light';
  const isLarge = size === 'lg';
  const titleColor = isLight ? 'text-ivory-cream' : 'text-charcoal';
  const subtitleColor = isLight ? 'text-ivory-cream/70' : 'text-muted';
  const dividerColor = isLight ? 'bg-ivory-cream/25' : 'bg-charcoal/15';
  const ringColor = isLight ? 'ring-ivory-cream/25' : 'ring-charcoal/12';

  const emblemSize = isLarge ? 'h-10 w-10 lg:h-11 lg:w-11' : 'h-9 w-9';
  const imgDimension = isLarge ? 44 : 36;
  const dividerHeight = isLarge ? 'h-7' : 'h-6';
  const titleSize = isLarge
    ? 'text-[1.45rem] lg:text-[1.6rem] font-semibold tracking-[0.06em]'
    : 'text-[1.35rem] font-semibold tracking-[0.06em]';
  const subtitleSize = isLarge ? 'text-[10.5px]' : 'text-[10px]';

  return (
    <span className={`inline-flex items-center gap-3 ${isLarge ? 'lg:gap-3.5' : ''} ${className}`.trim()}>
      {logoUrl && !imageUnavailable ? (
        <span
          className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-ivory-cream ring-1 transition-all duration-300 ${emblemSize} ${ringColor}`}
        >
          <img
            src={logoUrl}
            alt={businessName}
            width={imgDimension}
            height={imgDimension}
            onError={() => setImageUnavailable(true)}
            className="h-full w-full scale-[1.24] object-cover object-center"
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 items-center justify-center rounded-full ring-1 transition-all duration-300 ${emblemSize} ${ringColor}`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className={`h-5 w-5 ${isLight ? 'text-ivory-cream' : 'text-botanical'}`}
          >
            <path
              d="M12 4C8.5 7.5 7 11 7 13.5C7 16.5 9.2 18.8 12 18.8C14.8 18.8 17 16.5 17 13.5C17 11 15.5 7.5 12 4Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <path
              d="M12 20.5V9.5"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
        </span>
      )}

      <span className={`w-px shrink-0 transition-all duration-300 ${dividerHeight} ${dividerColor}`} aria-hidden="true" />

      <span className="inline-flex flex-col leading-none">
        <span
          className={`font-heading transition-all duration-300 ${titleSize} ${titleColor}`}
        >
          NEK
        </span>
        {showSubtitle && (
          <span
            className={`mt-0.5 font-medium tracking-[0.05em] ${subtitleSize} ${
              subtitleAlwaysVisible ? '' : 'hidden lg:block'
            } ${subtitleColor}`}
          >
            Never Ending Keepsake
          </span>
        )}
      </span>
    </span>
  );
}
