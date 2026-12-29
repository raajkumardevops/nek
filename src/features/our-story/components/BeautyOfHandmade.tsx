import {
  HANDMADE_BEAUTY_IMAGE,
  HANDMADE_HIGHLIGHTS,
} from '@/features/our-story/data/ourStoryContent';

export function BeautyOfHandmade() {
  return (
    <section className="border-t border-border-subtle bg-surface py-14 sm:py-18 lg:py-22">
      <div className="nek-container">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-warm-taupe">
              Craftsmanship
            </p>
            <h2 className="mt-2 font-heading text-3xl font-medium leading-tight text-charcoal sm:text-4xl">
              The Beauty of Handmade
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Handmade floral gifting brings together patience, personalisation,
              and thoughtful detail—creating gifts that feel personal from the
              moment they are received.
            </p>

            <ul className="mt-6 space-y-3">
              {HANDMADE_HIGHLIGHTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm leading-relaxed text-charcoal"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sage-green"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-border-subtle bg-ivory-cream p-6 sm:p-10">
            <img
              src={HANDMADE_BEAUTY_IMAGE}
              alt="Handcrafted lavender tulip crochet bouquet"
              loading="lazy"
              className="max-h-80 w-full object-contain sm:max-h-96"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
