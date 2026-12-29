import type { StudioLayer } from '@/features/studio/store/useStudioStore';

export interface StudioPricingBreakdown {
  itemCount: number;
  flowersSubtotal: number;
  wrappersSubtotal: number;
  ribbonsSubtotal: number;
  accessoriesSubtotal: number;
  grandTotal: number;
}

export function calculateStudioPricing(
  layers: StudioLayer[]
): StudioPricingBreakdown {
  let flowersSubtotal = 0;
  let wrappersSubtotal = 0;
  let ribbonsSubtotal = 0;
  let accessoriesSubtotal = 0;

  for (const layer of layers) {
    const price = Number.isFinite(layer.price) ? layer.price : 0;
    switch (layer.category) {
      case 'Flowers':
        flowersSubtotal += price;
        break;
      case 'Wrappers':
        wrappersSubtotal += price;
        break;
      case 'Ribbons':
        ribbonsSubtotal += price;
        break;
      case 'Accessories':
        accessoriesSubtotal += price;
        break;
    }
  }

  return {
    itemCount: layers.length,
    flowersSubtotal,
    wrappersSubtotal,
    ribbonsSubtotal,
    accessoriesSubtotal,
    grandTotal:
      flowersSubtotal +
      wrappersSubtotal +
      ribbonsSubtotal +
      accessoriesSubtotal,
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
