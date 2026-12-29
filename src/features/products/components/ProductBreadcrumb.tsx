import { Link } from 'react-router-dom';

interface ProductBreadcrumbProps {
  collectionSlug: string;
  collectionTitle: string;
  productName: string;
}

export function ProductBreadcrumb({
  collectionSlug,
  collectionTitle,
  productName,
}: ProductBreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link to="/" className="transition-colors hover:text-charcoal">
            Home
          </Link>
        </li>
        <li aria-hidden="true" className="text-warm-taupe">
          &gt;
        </li>
        <li>
          <Link
            to="/collections"
            className="transition-colors hover:text-charcoal"
          >
            Collections
          </Link>
        </li>
        <li aria-hidden="true" className="text-warm-taupe">
          &gt;
        </li>
        <li>
          <Link
            to={`/collections/${collectionSlug}`}
            className="transition-colors hover:text-charcoal"
          >
            {collectionTitle}
          </Link>
        </li>
        <li aria-hidden="true" className="text-warm-taupe">
          &gt;
        </li>
        <li aria-current="page" className="font-medium text-charcoal">
          {productName}
        </li>
      </ol>
    </nav>
  );
}
