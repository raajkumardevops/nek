import type { CollectionProductAvailability } from '@/features/collections/data/collectionDetailsData';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';
export type AvailabilityFilter = 'all' | CollectionProductAvailability;

interface ProductToolbarProps {
  totalCount: number;
  filteredCount: number;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  availabilityFilter: AvailabilityFilter;
  onAvailabilityChange: (value: AvailabilityFilter) => void;
  onClearFilters: () => void;
}

export function ProductToolbar({
  totalCount,
  filteredCount,
  sortBy,
  onSortChange,
  availabilityFilter,
  onAvailabilityChange,
  onClearFilters,
}: ProductToolbarProps) {
  const hasActiveFilters = sortBy !== 'featured' || availabilityFilter !== 'all';

  return (
    <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted">
        Showing <span className="font-medium text-charcoal">{filteredCount}</span>{' '}
        of <span className="font-medium text-charcoal">{totalCount}</span>{' '}
        {totalCount === 1 ? 'product' : 'products'}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">
          <span className="sr-only sm:not-sr-only">Availability</span>
          <select
            aria-label="Filter by availability"
            value={availabilityFilter}
            onChange={(e) =>
              onAvailabilityChange(e.target.value as AvailabilityFilter)
            }
            className="min-h-10 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-sm text-charcoal focus:border-warm-taupe focus:outline-none"
          >
            <option value="all">All Availability</option>
            <option value="In Stock">In Stock</option>
            <option value="Made to Order">Made to Order</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-muted">
          <span className="sr-only sm:not-sr-only">Sort by</span>
          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="min-h-10 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-sm text-charcoal focus:border-warm-taupe focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </label>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-10 rounded-lg border border-border-subtle px-3 py-1.5 text-sm font-medium text-charcoal transition-colors hover:bg-dusty-rose/50"
          >
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}
