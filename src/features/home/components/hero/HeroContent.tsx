import { useEffect, useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';

interface HeroHeading {
  line1: string;
  line2Prefix: string;
  line2Accent: string;
}

const HERO_HEADINGS: HeroHeading[] = [
  {
    line1: 'Every gift has a story.',
    line2Prefix: 'Make yours ',
    line2Accent: 'bloom.',
  },
  {
    line1: 'Designed by you.',
    line2Prefix: 'Made with ',
    line2Accent: 'love.',
  },
  {
    line1: 'More than flowers.',
    line2Prefix: 'A memory to ',
    line2Accent: 'keep.',
  },
];

const ROTATE_INTERVAL_MS = 4800;
const FADE_DURATION_MS = 450;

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
 * eyebrow, smoothly rotating two-line heading, preserved description, and CTA buttons.
 */
export function HeroContent() {
  const [headingIndex, setHeadingIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    let fadeTimeout: number | undefined;
    const interval = window.setInterval(() => {
      setIsTransitioning(true);
      fadeTimeout = window.setTimeout(() => {
        setHeadingIndex((prev) => (prev + 1) % HERO_HEADINGS.length);
        setIsTransitioning(false);
      }, FADE_DURATION_MS);
    }, ROTATE_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);
      if (fadeTimeout) window.clearTimeout(fadeTimeout);
    };
  }, []);

  const currentHeading = HERO_HEADINGS[headingIndex] ?? HERO_HEADINGS[0];

  return (
    <div className="max-w-xl motion-safe:animate-[nekFadeUp_650ms_ease-out_both]">
      {/* Editorial Eyebrow */}
      <div className="flex items-center gap-3">
        <span
          className="inline-block h-px w-7 bg-brass/80 sm:w-8"
          aria-hidden="true"
        />
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brass sm:text-xs">
          The Art of Handmade Flowers
        </p>
      </div>

      {/* Stable-Height Dynamic Rotating Two-Line Headline */}
      <div className="mt-4 min-h-[4.5rem] sm:mt-5 sm:min-h-[6.6rem] md:min-h-[5.4rem] lg:min-h-[6.8rem] xl:min-h-[8.5rem]">
        <h1
          aria-live="polite"
          className={`font-heading text-[2rem] font-semibold leading-[1.08] tracking-[-0.015em] text-charcoal transition-all duration-[450ms] ease-out sm:text-[2.95rem] md:text-[2.45rem] lg:text-[3.05rem] xl:text-[3.85rem] ${
            isTransitioning
              ? 'translate-y-1.5 opacity-0'
              : 'translate-y-0 opacity-100'
          }`}
        >
          <span className="block whitespace-nowrap">{currentHeading.line1}</span>
          <span className="block whitespace-nowrap">
            {currentHeading.line2Prefix}
            <span className="font-semibold italic text-botanical">
              {currentHeading.line2Accent}
            </span>
          </span>
        </h1>
      </div>

      {/* Preserved Supporting Paragraph */}
      <p className="mt-4 max-w-[44ch] text-[0.9375rem] font-medium leading-[1.68] text-muted sm:mt-5 sm:text-[1rem] xl:text-[1.0625rem]">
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
