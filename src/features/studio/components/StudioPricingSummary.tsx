import { useMemo, useState } from 'react';
import { useStudioStore } from '@/features/studio/store/useStudioStore';
import {
  calculateStudioPricing,
  formatINR,
} from '@/features/studio/utils/studioPricing';

export function StudioPricingSummary() {
  const layers = useStudioStore((s) => s.layers);
  const [expanded, setExpanded] = useState(false);

  const pricing = useMemo(() => calculateStudioPricing(layers), [layers]);

  return (
    <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs">
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium uppercase tracking-wider text-warm-taupe">
          Price Summary
        </p>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-[11px] font-medium text-charcoal underline underline-offset-4"
        >
          {expanded ? 'Hide Details' : `${pricing.itemCount} items · Details`}
        </button>
      </div>

      {expanded && (
        <dl className="mt-3 space-y-1.5 border-t border-border-subtle pt-3 text-muted">
          <div className="flex justify-between">
            <dt>Flowers</dt>
            <dd className="text-charcoal">
              {formatINR(pricing.flowersSubtotal)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt>Wrapping</dt>
            <dd className="text-charcoal">
              {formatINR(pricing.wrappersSubtotal)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt>Ribbons</dt>
            <dd className="text-charcoal">
              {formatINR(pricing.ribbonsSubtotal)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt>Accessories</dt>
            <dd className="text-charcoal">
              {formatINR(pricing.accessoriesSubtotal)}
            </dd>
          </div>
        </dl>
      )}

      <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-3 text-sm">
        <span className="font-medium text-charcoal">Estimated Total</span>
        <span className="font-semibold text-charcoal">
          {formatINR(pricing.grandTotal)}
        </span>
      </div>
    </div>
  );
}
