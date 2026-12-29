import { SectionHeading } from '@/components/ui/SectionHeading';
import { HOW_IT_WORKS_STEPS } from '@/features/custom-creations/data/customCreationsContent';

export function HowItWorks() {
  return (
    <section className="border-t border-border-subtle bg-ivory-cream py-14 sm:py-18 lg:py-22">
      <div className="nek-container">
        <SectionHeading
          eyebrow="Simple Process"
          title="How It Works"
          description="From your initial idea to a finished handmade keepsake."
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-border-subtle bg-surface p-6"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-dusty-rose/70 font-heading text-base font-medium text-charcoal">
                {item.step}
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
