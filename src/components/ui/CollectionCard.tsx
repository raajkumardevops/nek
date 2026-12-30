import { Link } from 'react-router-dom';

export interface CollectionCardProps {
  title: string;
  description: string;
  image?: string;
  to: string;
  variant?: 'default' | 'gallery';
  productCount?: number;
  tabIndex?: number;
  onCardClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

function LayersIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-muted"
    >
      <path
        d="M12 3L20 7.5L12 12L4 7.5L12 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M4 12L12 16.5L20 12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 16.5L12 21L20 16.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CollectionCard({
  title,
  description,
  image,
  to,
  variant = 'default',
  productCount,
  tabIndex,
  onCardClick,
}: CollectionCardProps) {
  if (variant === 'gallery') {
    const countLabel =
      typeof productCount === 'number'
        ? `${String(productCount).padStart(2, '0')} ${productCount === 1 ? 'design' : 'designs'}`
        : null;

    return (
      <Link
        to={to}
        tabIndex={tabIndex}
        onClick={onCardClick}
        draggable={false}
        className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface p-2.5 transition-colors duration-300 ease-out hover:border-brass/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:p-3"
      >
        {/* Fixed image height so card & image height stay constant during desktop expansion */}
        <div className="relative h-[196px] w-full shrink-0 overflow-hidden rounded-xl bg-ivory-cream sm:h-[214px] lg:h-[224px]">
          {image ? (
            <img
              src={image}
              alt={title}
              width={480}
              height={360}
              loading="lazy"
              draggable={false}
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-6">
              <span className="text-center font-heading text-xl text-warm-taupe">
                {title}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col px-2 pb-2 pt-4 sm:px-2.5">
          <h3 className="font-heading text-2xl font-medium leading-tight text-charcoal lg:text-[1.6rem]">
            {title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
            {description}
          </p>

          <div className="mt-auto flex items-center justify-between gap-2 pt-4">
            {countLabel ? (
              <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted">
                <LayersIcon />
                <span>{countLabel}</span>
              </span>
            ) : (
              <span aria-hidden="true" />
            )}

            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-charcoal transition-colors duration-200 group-hover:text-botanical sm:text-[0.8125rem]">
              <span>Explore collection</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5"
              >
                &rarr;
              </span>
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-colors hover:border-warm-taupe">
      <div className="flex aspect-4/3 items-center justify-center bg-ivory-cream/70 p-6">
        {image ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="font-heading text-xl text-warm-taupe">
            {title}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <h3 className="font-heading text-2xl font-medium text-charcoal">
            {title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {description}
          </p>
        </div>

        <div className="mt-5">
          <Link to={to} className="btn-link text-sm">
            Explore &rarr;
          </Link>
        </div>
      </div>
    </article>
  );
}
