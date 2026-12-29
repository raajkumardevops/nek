import { ButtonLink } from '@/components/ui/Button';

function ArrowUpRightIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Vertically centered left-column editorial content:
 * eyebrow, exact two-line headline, description, and CTA buttons.
 */
export function HeroContent() {
  return (
    <div className="max-w-xl motion-safe:animate-[nekFadeUp_650ms_ease-out_both]">
      {/* Editorial Eyebrow */}
      <div className="flex items-center gap-3">
        <span
          className="inline-block h-px w-7 bg-brass/80 sm:w-8"
          aria-hidden="true"
        />
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-brass sm:text-xs">
          The Art of Handmade Flowers
        </p>
      </div>

      {/* Exact Two-Line Headline */}
      <h1 className="mt-4 font-heading text-[2.2rem] font-medium leading-[1.08] tracking-[-0.015em] text-charcoal sm:mt-5 sm:text-[2.95rem] md:text-[2.55rem] lg:text-[3.2rem] xl:text-[4rem]">
        <span className="block whitespace-nowrap">Flowers that last.</span>
        <span className="block whitespace-nowrap">
          Memories that{' '}
          <span className="font-normal italic text-botanical">bloom.</span>
        </span>
      </h1>

      {/* Supporting Paragraph */}
      <p className="mt-4 max-w-[44ch] text-[0.9375rem] leading-[1.68] text-muted sm:mt-5 sm:text-[1rem] xl:text-[1.0625rem]">
        Thoughtfully handcrafted crochet flowers and keepsakes, made to turn
        meaningful moments into something everlasting.
      </p>

      {/* CTA Buttons */}
      <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:gap-4">
        <ButtonLink
          to="/collections"
          variant="primary"
          className="min-h-12 whitespace-nowrap px-7 transition-all duration-200 hover:-translate-y-0.5 hover:bg-botanical-hover active:translate-y-0 lg:px-8"
        >
          <span>Explore Collections</span>
          <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 opacity-90" />
        </ButtonLink>
        <ButtonLink
          to="/studio"
          variant="secondary"
          className="min-h-12 whitespace-nowrap border-charcoal/25 bg-surface/45 px-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-botanical/60 hover:bg-botanical/5 active:translate-y-0"
        >
          Design a Bouquet
        </ButtonLink>
      </div>
    </div>
  );
}
