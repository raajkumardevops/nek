import type { ReactNode } from 'react';

interface PagePlaceholderProps {
  eyebrow?: string;
  title: string;
  description: string;
  meta?: string;
  children?: ReactNode;
}

/**
 * Structural placeholder for Phase 01 routes.
 * Replaced by full page implementations in subsequent phases.
 */
export function PagePlaceholder({
  eyebrow = 'Phase 01 · Route Foundation',
  title,
  description,
  meta,
  children,
}: PagePlaceholderProps) {
  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <div className="nek-container">
        <div className="max-w-2xl rounded-2xl border border-border-subtle bg-surface p-6 sm:p-10 shadow-(--shadow-soft)">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-warm-taupe">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-heading text-3xl font-medium sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted">
            {description}
          </p>
          {meta && (
            <p className="mt-4 inline-block rounded-lg bg-dusty-rose/60 px-3 py-1.5 text-xs font-medium text-charcoal">
              {meta}
            </p>
          )}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
    </section>
  );
}
