interface AdminSectionPlaceholderProps {
  title: string;
  description: string;
  routePath: string;
}

export function AdminSectionPlaceholder({
  title,
  description,
  routePath,
}: AdminSectionPlaceholderProps) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-sans text-xl font-semibold text-neutral-900">
          {title}
        </h1>
        <span className="rounded-md bg-neutral-100 px-2.5 py-1 font-mono text-xs text-neutral-600">
          {routePath}
        </span>
      </div>
      <p className="mt-2 text-sm text-neutral-600">{description}</p>
      <div className="mt-4 rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-4 text-xs text-neutral-500">
        Module implementation deferred to later phases. Protected by{' '}
        <code>AdminRouteGuard</code> (Supabase Auth integration pending).
      </div>
    </section>
  );
}
