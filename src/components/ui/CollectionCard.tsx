import { Link } from 'react-router-dom';

export interface CollectionCardProps {
  title: string;
  description: string;
  image?: string;
  to: string;
}

export function CollectionCard({
  title,
  description,
  image,
  to,
}: CollectionCardProps) {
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
          <Link
            to={to}
            className="btn-link text-sm"
          >
            Explore &rarr;
          </Link>
        </div>
      </div>
    </article>
  );
}
