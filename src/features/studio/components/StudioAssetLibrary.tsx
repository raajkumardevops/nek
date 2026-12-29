import { useMemo } from 'react';
import { StudioAssetCard } from '@/features/studio/components/StudioAssetCard';
import {
  CATEGORY_FILTERS,
  STUDIO_ASSETS,
  STUDIO_CATEGORIES,
} from '@/features/studio/data/studioAssets';
import { useStudioStore } from '@/features/studio/store/useStudioStore';

export function StudioAssetLibrary() {
  const {
    activeCategory,
    searchQuery,
    activeFilter,
    layers,
    setActiveCategory,
    setSearchQuery,
    setActiveFilter,
    addLayer,
  } = useStudioStore();

  const filters = CATEGORY_FILTERS[activeCategory];

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STUDIO_ASSETS.filter((asset) => {
      if (asset.category !== activeCategory) return false;
      if (activeFilter !== 'All' && asset.subCategory !== activeFilter) {
        return false;
      }
      if (q && !asset.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeCategory, activeFilter, searchQuery]);

  const addedAssetIds = useMemo(
    () => new Set(layers.map((l) => l.assetId)),
    [layers]
  );

  return (
    <div className="flex h-full flex-col gap-4">
      <div>
        <h2 className="font-heading text-2xl font-medium text-charcoal">
          Asset Library
        </h2>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search flowers, wrappers..."
          aria-label="Search studio assets"
          className="mt-2.5 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-xs text-charcoal placeholder:text-muted/70 focus:border-warm-taupe focus:outline-none"
        />
      </div>

      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Asset categories"
        className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2"
      >
        {STUDIO_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat}
            onClick={() => setActiveCategory(cat)}
            className={`min-h-9 rounded-lg px-2.5 text-xs font-medium transition-colors ${
              activeCategory === cat
                ? 'bg-charcoal text-ivory-cream'
                : 'border border-border-subtle bg-surface text-charcoal hover:bg-dusty-rose/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-1.5">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
              activeFilter === filter
                ? 'bg-dusty-rose text-charcoal'
                : 'border border-border-subtle bg-surface text-muted hover:text-charcoal'
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Two-Column Responsive Asset Grid */}
      {filteredAssets.length === 0 ? (
        <p className="py-8 text-center text-xs text-muted">
          No matching items in {activeCategory}.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 overflow-y-auto pr-0.5">
          {filteredAssets.map((asset) => (
            <StudioAssetCard
              key={asset.id}
              asset={asset}
              isSelected={addedAssetIds.has(asset.id)}
              onAdd={addLayer}
            />
          ))}
        </div>
      )}
    </div>
  );
}
