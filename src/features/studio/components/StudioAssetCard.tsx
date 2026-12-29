import type { StudioAsset } from '@/features/studio/data/studioAssets';

interface StudioAssetCardProps {
  asset: StudioAsset;
  isSelected: boolean;
  onAdd: (asset: StudioAsset) => void;
}

export function StudioAssetCard({
  asset,
  isSelected,
  onAdd,
}: StudioAssetCardProps) {
  return (
    <button
      type="button"
      onClick={() => onAdd(asset)}
      className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors ${
        isSelected
          ? 'border-charcoal bg-dusty-rose/45'
          : 'border-border-subtle bg-surface hover:border-warm-taupe'
      }`}
    >
      <div className="relative flex aspect-square w-full items-center justify-center bg-ivory-cream/70 p-3">
        <img
          src={asset.image}
          alt={asset.name}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
        />
        {isSelected && (
          <span className="absolute top-2 right-2 rounded-full bg-charcoal px-2 py-0.5 text-[10px] font-medium text-ivory-cream">
            Added
          </span>
        )}
      </div>
      <div className="p-2.5">
        <p className="truncate text-xs font-medium text-charcoal">
          {asset.name}
        </p>
        <p className="mt-0.5 text-[11px] text-muted">₹{asset.price}</p>
      </div>
    </button>
  );
}
