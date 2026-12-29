import { SectionHeading } from '@/components/ui/SectionHeading';
import { WHY_CHOOSE_NEK } from '@/features/home/data/homeContent';

export function WhyChooseNEK() {
  return (
    <section className="border-t border-border-subtle bg-ivory-cream py-14 sm:py-18 lg:py-22">
      <div className="nek-container">
        <SectionHeading
          eyebrow="Why Choose NEK"
          title="Made With Love, Meant to Last."
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_NEK.map((item, index) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border-subtle bg-surface p-6"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-sage-green/15 font-heading text-lg font-medium text-charcoal"
              >
                0{index + 1}
              </span>
              <h3 className="mt-4 font-heading text-2xl font-medium text-charcoal">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
