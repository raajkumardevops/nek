import { SectionHeading } from '@/components/ui/SectionHeading';
import { CUSTOMISATION_CATEGORIES } from '@/features/custom-creations/data/customCreationsContent';

export function WhatCanBeCustomised() {
  return (
    <section className="border-t border-border-subtle bg-surface py-14 sm:py-18 lg:py-22">
      <div className="nek-container">
        <SectionHeading
          eyebrow="Personalisation"
          title="What Can Be Customised?"
          description="Tailor every detail of your keepsake to suit your celebration."
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTOMISATION_CATEGORIES.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-border-subtle bg-ivory-cream p-6"
            >
              <h3 className="font-heading text-2xl font-medium text-charcoal">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
