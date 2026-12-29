import { SectionHeading } from '@/components/ui/SectionHeading';
import { HELP_CATEGORIES } from '@/features/contact/data/contactContent';

export function HowWeCanHelp() {
  return (
    <section className="border-t border-border-subtle bg-surface py-14 sm:py-18">
      <div className="nek-container">
        <SectionHeading
          eyebrow="Support"
          title="How We Can Help"
          description="Whether you are choosing a bouquet or planning a custom gift, we are here to help."
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {HELP_CATEGORIES.map((item) => (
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
