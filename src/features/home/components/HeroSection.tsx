import { lazy, Suspense } from 'react';
import { HeroContent } from './hero/HeroContent';

const HeroBouquetScene = lazy(() =>
  import('./hero/HeroBouquetScene').then((m) => ({
    default: m.HeroBouquetScene,
  }))
);

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-ivory-cream py-12 md:py-16 lg:py-20 xl:py-24">
      {/* Subtle Luxury Floral Atelier Botanical Background Layers */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* Soft warm radial glow on right half (no redundant CSS blur filter) */}
        <div
          className="absolute right-[-6%] top-1/2 h-[440px] w-[440px] -translate-y-1/2 rounded-full opacity-90 sm:h-[580px] sm:w-[580px] lg:right-[0%] lg:h-[720px] lg:w-[720px]"
          style={{
            background:
              'radial-gradient(circle, rgba(255,253,249,0.92) 0%, rgba(212,183,173,0.18) 42%, rgba(247,243,237,0) 70%)',
          }}
        />

        {/* Soft muted sage botanical wash (bottom-left, no redundant CSS blur filter) */}
        <div
          className="absolute -bottom-24 -left-24 h-[400px] w-[400px] rounded-full opacity-70 lg:h-[520px] lg:w-[520px]"
          style={{
            background:
              'radial-gradient(circle, rgba(138,146,126,0.18) 0%, rgba(247,243,237,0) 68%)',
          }}
        />

        {/* Subtle Top-Left Botanical Leaf Sprig */}
        <svg
          className="absolute -left-3 -top-2 hidden h-36 w-36 text-sage-green/35 md:block lg:h-48 lg:w-48"
          viewBox="0 0 180 180"
          fill="none"
        >
          <path
            d="M-8 -6C28 28 54 58 76 112"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M18 22C42 18 58 26 66 42C44 46 28 38 18 22Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <path
            d="M42 54C66 48 84 56 94 74C70 78 52 70 42 54Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="0.9"
          />
          <path
            d="M34 52C18 62 12 80 16 98C34 88 40 70 34 52Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="0.9"
          />
        </svg>

        {/* Subtle Bottom-Left Botanical Leaf Accent */}
        <svg
          className="absolute -bottom-4 -left-4 hidden h-36 w-32 text-sage-green/30 md:block xl:h-44 xl:w-40"
          viewBox="0 0 150 180"
          fill="none"
        >
          <path
            d="M0 178C26 142 48 112 68 62"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M28 134C10 120 8 98 16 82C32 94 36 116 28 134Z"
            fill="currentColor"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="0.8"
          />
          <path
            d="M44 108C66 102 84 110 92 126C70 130 52 122 44 108Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="0.8"
          />
        </svg>

        {/* Subtle Top-Right Botanical Leaf Sprig */}
        <svg
          className="absolute -right-4 top-2 hidden h-36 w-36 text-sage-green/35 md:block lg:h-44 lg:w-44"
          viewBox="0 0 160 160"
          fill="none"
        >
          <path
            d="M164 4C128 32 100 58 76 96"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M126 30C104 22 86 28 76 42C98 48 116 44 126 30Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="0.8"
          />
          <path
            d="M104 62C122 64 136 74 142 90C122 90 108 78 104 62Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="0.8"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="nek-container relative z-10">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10 lg:gap-14 xl:gap-16">
          {/* Left Column: Vertically Centered Editorial Content */}
          <div className="min-w-0 md:col-span-6">
            <HeroContent />
          </div>

          {/* Right Column: Complete 3D Crochet Sunflower + Circular Stage aligned flush with right container edge on desktop */}
          <div className="flex min-w-0 justify-center md:col-span-6 lg:justify-end">
            <div className="relative flex w-full items-center justify-center lg:max-w-[460px] xl:max-w-[520px]">
              {/* Centered circular botanical backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[320px] w-[320px] rounded-full border border-brass/20 bg-[radial-gradient(circle,rgba(255,253,249,0.68)_0%,rgba(235,227,216,0.32)_66%,rgba(247,243,237,0)_100%)] sm:h-[380px] sm:w-[380px] md:h-[360px] md:w-[360px] lg:h-[440px] lg:w-[440px] xl:h-[500px] xl:w-[500px]"
              />

              {/* Delicate botanical line-art stem left of circular backdrop */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 top-[10%] hidden h-48 w-24 text-brass/40 lg:block xl:-left-10 xl:h-56 xl:w-28"
                viewBox="0 0 120 260"
                fill="none"
              >
                <path
                  d="M84 252C68 188 54 120 38 18"
                  stroke="currentColor"
                  strokeWidth="0.95"
                  strokeLinecap="round"
                />
                <path
                  d="M66 176C42 162 24 142 18 120C42 128 58 148 66 176Z"
                  stroke="currentColor"
                  strokeWidth="0.85"
                />
                <path
                  d="M54 126C74 112 86 90 86 68C68 80 56 102 54 126Z"
                  stroke="currentColor"
                  strokeWidth="0.85"
                />
                <path
                  d="M44 76C26 66 16 50 14 34C32 42 42 58 44 76Z"
                  stroke="currentColor"
                  strokeWidth="0.85"
                />
              </svg>

              {/* Delicate botanical line-art sprig right of circular backdrop */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 bottom-[8%] hidden h-40 w-24 text-brass/40 lg:block xl:-right-6 xl:h-48 xl:w-28"
                viewBox="0 0 120 200"
                fill="none"
              >
                <path
                  d="M22 192C38 136 58 84 82 20"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                />
                <path
                  d="M46 124C34 102 32 78 38 58C52 76 54 102 46 124Z"
                  stroke="currentColor"
                  strokeWidth="0.8"
                />
                <path
                  d="M62 84C82 78 96 64 104 46C84 52 70 66 62 84Z"
                  fill="#D4B7AD"
                  fillOpacity="0.22"
                  stroke="currentColor"
                  strokeWidth="0.8"
                />
              </svg>

              <Suspense
                fallback={
                  <div
                    className="flex h-[360px] w-full items-center justify-center sm:h-[420px] md:h-[400px] lg:h-[490px] xl:h-[550px]"
                    aria-label="Loading 3D crochet flower"
                  >
                    <span className="text-xs tracking-[0.12em] text-muted">
                      Loading 3D preview...
                    </span>
                  </div>
                }
              >
                <HeroBouquetScene className="relative z-10 h-[360px] w-full sm:h-[420px] md:h-[400px] lg:h-[490px] xl:h-[550px]" />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
