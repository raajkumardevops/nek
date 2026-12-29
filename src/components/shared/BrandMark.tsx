import { useEffect, useState } from 'react';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';

interface BrandMarkProps {
  className?: string;
}

/**
 * Renders the configured NEK brand logo from `business_settings`
 * (defaulting to `/images/brand/nek-logo.png`).
 */
export function BrandMark({ className = '' }: BrandMarkProps) {
  const { settings } = useBusinessSettings();
  const logoUrl = settings.business_profile.businessLogoUrl?.trim() ?? '';
  const businessName =
    settings.business_profile.businessName || 'NEK – Never Ending Keepsake';

  const [imageUnavailable, setImageUnavailable] = useState(false);

  useEffect(() => {
    setImageUnavailable(false);
  }, [logoUrl]);

  if (!logoUrl || imageUnavailable) {
    return (
      <span
        className={`inline-flex flex-col leading-none text-charcoal ${className}`.trim()}
      >
        <span className="font-heading text-2xl font-medium tracking-wide">
          NEK
        </span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-muted">
          Never Ending Keepsake
        </span>
      </span>
    );
  }

  return (
    <img
      src={logoUrl}
      alt={businessName}
      onError={() => setImageUnavailable(true)}
      className={`h-10 w-auto object-contain ${className}`.trim()}
    />
  );
}
