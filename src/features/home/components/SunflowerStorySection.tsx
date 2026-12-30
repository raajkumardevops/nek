import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BOUQUET_STORY_STAGES, STUDIO_FEATURES } from '../data/storytellingContent';

const SunflowerStoryScene = lazy(() =>
  import('./storytelling/SunflowerStoryScene').then((m) => ({
    default: m.SunflowerStoryScene,
  }))
);

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  return `rgb(${Math.round(lerp(c1[0], c2[0], t))}, ${Math.round(
    lerp(c1[1], c2[1], t)
  )}, ${Math.round(lerp(c1[2], c2[2], t))})`;
}

// Warm Ivory (#F7F3ED) ↔ Deep Botanical Green (#263C32)
const IVORY_RGB: [number, number, number] = [247, 243, 237];
const BOTANICAL_RGB: [number, number, number] = [38, 60, 50];
// Charcoal (#302B27) ↔ Warm Ivory (#F7F3ED)
const CHARCOAL_RGB: [number, number, number] = [48, 43, 39];
// Muted (#766F68) ↔ Soft Sage Ivory (#D2D6CC)
const MUTED_LIGHT_RGB: [number, number, number] = [118, 111, 104];
const MUTED_DARK_RGB: [number, number, number] = [210, 214, 204];
// Eyebrow / Label: Antique Brass (#B28A55) ↔ Dusty Blush (#D4B7AD)
const BRASS_RGB: [number, number, number] = [178, 138, 85];
const BLUSH_RGB: [number, number, number] = [212, 183, 173];

// 8 exact stage boundaries matching SunflowerStoryScene animation windows
function getStageIndex(progress: number): number {
  if (progress < 0.11) return 0; // 01 Complete Bouquet
  if (progress < 0.24) return 1; // 02 Sunflowers
  if (progress < 0.37) return 2; // 03 Red Rose
  if (progress < 0.5) return 3; // 04 White Daisies
  if (progress < 0.63) return 4; // 05 Leaves & Stems
  if (progress < 0.76) return 5; // 06 Wrapper
  if (progress < 0.88) return 6; // 07 Ribbon
  return 7; // 08 Final Reassembled Bouquet
}

function ArrowUpRightIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FeatureIcon({ id }: { id: string }) {
  if (id === 'colours') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-brass">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="9" cy="10" r="1.3" fill="currentColor" />
        <circle cx="14.5" cy="9" r="1.3" fill="currentColor" />
        <circle cx="15" cy="14" r="1.3" fill="currentColor" />
      </svg>
    );
  }
  if (id === 'arrange') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-brass">
        <path d="M12 4L20 8.5L12 13L4 8.5L12 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M4 13L12 17.5L20 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-brass">
      <path
        d="M12 3.5C8.5 7 6.5 10.2 6.5 13C6.5 16 9 18.5 12 18.5C15 18.5 17.5 16 17.5 13C17.5 10.2 15.5 7 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M12 20.5V9.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Lightweight, non-pinned Deep Botanical editorial sequence for mobile (<768px)
 * so scrolling stays fast without mounting an oversized sticky 3D Canvas.
 */
function MobileBouquetStoryList() {
  return (
    <div className="relative overflow-hidden bg-botanical py-14 text-ivory-cream">
      <div className="nek-container relative z-10">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-6 bg-brass/70" aria-hidden="true" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brass">
              The NEK Studio
            </p>
            <span className="h-px w-6 bg-brass/70" aria-hidden="true" />
          </div>
          <h2 className="mt-3 font-heading text-3xl font-medium leading-[1.1] text-ivory-cream sm:text-4xl">
            Inside Your Custom Bouquet
          </h2>
          <p className="mx-auto mt-3 max-w-[38ch] text-sm leading-relaxed text-ivory-cream/75">
            Explore each element, see what it is, and learn how you can
            personalise it in the NEK Studio.
          </p>
        </div>

        <ol className="mt-9 divide-y divide-ivory-cream/15 border-t border-ivory-cream/15">
          {BOUQUET_STORY_STAGES.map((stage) => (
            <li key={stage.id} className="py-6">
              <div className="flex items-center gap-3">
                <span className="rounded-full border border-brass/55 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.14em] text-brass">
                  {stage.number}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ivory-cream/70">
                  {stage.rightLabel}
                </span>
              </div>
              <h3 className="mt-2.5 font-heading text-2xl font-medium text-ivory-cream">
                {stage.rightTitle}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ivory-cream/75">
                {stage.rightDescription}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-8 text-center">
          <Link
            to="/studio"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ivory-cream px-7 text-sm font-semibold text-botanical transition-colors hover:bg-surface"
          >
            <span>Create your own bouquet</span>
            <ArrowUpRightIcon />
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Scroll-driven 8-stage 3D bouquet anatomy experience placed immediately after the Hero.
 * Reuses the exact hero `BouquetScene` with demand-based rendering on desktop/tablet
 * and a lightweight vertical botanical list on mobile.
 */
export function SunflowerStorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(-1);
  const listenersRef = useRef<Set<(p: number) => void>>(new Set());
  const isInViewportRef = useRef(false);

  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(min-width: 768px)').matches;
  });
  const [activeStage, setActiveStage] = useState(0);
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const desktopMq = window.matchMedia('(min-width: 768px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    setIsDesktopOrTablet(desktopMq.matches);
    setWebglSupported(isWebGLAvailable());
    setReducedMotion(motionMq.matches);

    const onDesktopChange = (e: MediaQueryListEvent) => setIsDesktopOrTablet(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);

    desktopMq.addEventListener('change', onDesktopChange);
    motionMq.addEventListener('change', onMotionChange);
    return () => {
      desktopMq.removeEventListener('change', onDesktopChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const subscribeProgress = useCallback((cb: (p: number) => void) => {
    listenersRef.current.add(cb);
    return () => {
      listenersRef.current.delete(cb);
    };
  }, []);

  // Track section visibility so scroll updates skip work offscreen
  useEffect(() => {
    if (!isDesktopOrTablet) return;
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') {
      isInViewportRef.current = true;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) isInViewportRef.current = entry.isIntersecting;
      },
      { rootMargin: '200px 0px', threshold: 0 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [isDesktopOrTablet]);

  // rAF-throttled scroll progress updater (zero per-pixel React re-renders)
  useEffect(() => {
    if (!isDesktopOrTablet) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = clamp01(-rect.top / scrollable);

      if (Math.abs(raw - progressRef.current) < 0.0004 && rect.top !== 0) {
        return;
      }

      progressRef.current = raw;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${raw.toFixed(4)})`;
      }

      // Smooth reversible colour interpolation: Warm Ivory → Deep Botanical → Warm Ivory
      // Finishes returning to #F7F3ED at 0.94 so no green leaks into the next section
      const enterGreen = smoothstep(0.0, 0.11, raw);
      const exitGreen = 1 - smoothstep(0.82, 0.94, raw);
      const greenMix = enterGreen * exitGreen;

      if (stickyRef.current) {
        stickyRef.current.style.backgroundColor = lerpColor(
          IVORY_RGB,
          BOTANICAL_RGB,
          greenMix
        );
        stickyRef.current.style.setProperty(
          '--story-fg',
          lerpColor(CHARCOAL_RGB, IVORY_RGB, greenMix)
        );
        stickyRef.current.style.setProperty(
          '--story-muted',
          lerpColor(MUTED_LIGHT_RGB, MUTED_DARK_RGB, greenMix)
        );
        stickyRef.current.style.setProperty(
          '--story-label',
          lerpColor(BRASS_RGB, BLUSH_RGB, greenMix)
        );
        stickyRef.current.style.setProperty(
          '--story-track',
          greenMix < 0.5
            ? 'rgba(138, 146, 126, 0.35)'
            : 'rgba(247, 243, 237, 0.22)'
        );
        stickyRef.current.style.setProperty(
          '--story-dot-bg',
          lerpColor(IVORY_RGB, BOTANICAL_RGB, greenMix)
        );
        stickyRef.current.style.setProperty(
          '--story-cta-bg',
          lerpColor(BOTANICAL_RGB, IVORY_RGB, greenMix)
        );
        stickyRef.current.style.setProperty(
          '--story-cta-fg',
          lerpColor(IVORY_RGB, BOTANICAL_RGB, greenMix)
        );
      }

      if (vignetteRef.current) {
        vignetteRef.current.style.opacity = greenMix.toFixed(4);
      }

      const nextStage = getStageIndex(raw);
      setActiveStage((prev) => (prev === nextStage ? prev : nextStage));

      listenersRef.current.forEach((cb) => cb(raw));
    };

    const onScroll = () => {
      if (!isInViewportRef.current) return;
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isDesktopOrTablet]);

  if (!isDesktopOrTablet) {
    return (
      <section aria-label="Inside Your Custom Bouquet">
        <MobileBouquetStoryList />
      </section>
    );
  }

  const stage = BOUQUET_STORY_STAGES[activeStage] ?? BOUQUET_STORY_STAGES[0];
  const revealY = reducedMotion ? 0 : 14;
  const exitY = reducedMotion ? 0 : -8;
  const revealEase = [0.22, 1, 0.36, 1] as const;

  const itemMotion = (delay: number, duration = 0.52) => ({
    initial: { opacity: 0, y: revealY },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reducedMotion ? 0.01 : duration,
      delay: reducedMotion ? 0 : delay,
      ease: revealEase,
    },
  });

  return (
    <section
      ref={sectionRef}
      aria-label="Inside Your Custom Bouquet"
      className="relative bg-ivory-cream"
    >
      <div className="h-[640vh] lg:h-[760vh]">
        <div
          ref={stickyRef}
          className="sticky top-0 isolate flex h-screen w-full flex-col justify-between overflow-hidden py-7 lg:py-9"
          style={{
            backgroundColor: '#F7F3ED',
            color: 'var(--story-fg)',
            ['--story-fg' as string]: '#302B27',
            ['--story-muted' as string]: '#766F68',
            ['--story-label' as string]: '#B28A55',
            ['--story-track' as string]: 'rgba(138, 146, 126, 0.35)',
            ['--story-dot-bg' as string]: '#F7F3ED',
            ['--story-cta-bg' as string]: '#263C32',
            ['--story-cta-fg' as string]: '#F7F3ED',
          }}
        >
          {/* Subtle botanical radial vignette restricted to sticky viewport */}
          <div
            ref={vignetteRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,rgba(47,75,62,0.72)_0%,rgba(38,60,50,0)_62%)] will-change-[opacity]"
            style={{ opacity: 0 }}
          />
          {/* Subtle Corner Botanical Leaf Accents */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -left-4 -top-4 h-44 w-44 text-sage-green/20 lg:h-52 lg:w-52"
            viewBox="0 0 180 180"
            fill="none"
          >
            <path d="M-8 -6C28 28 54 58 76 112" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M18 22C42 18 58 26 66 42C44 46 28 38 18 22Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="0.9" />
            <path d="M42 54C66 48 84 56 94 74C70 78 52 70 42 54Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="0.9" />
          </svg>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 -right-4 h-44 w-44 text-sage-green/20 lg:h-52 lg:w-52"
            viewBox="0 0 180 180"
            fill="none"
          >
            <path d="M188 186C152 152 126 122 104 68" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M162 158C138 162 122 154 114 138C136 134 152 142 162 158Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="0.9" />
          </svg>

          {/* Top Section Header */}
          <div className="nek-container relative z-10 text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-brass/70" aria-hidden="true" />
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.22em]"
                style={{ color: 'var(--story-label)' }}
              >
                The NEK Studio
              </p>
              <span className="h-px w-8 bg-brass/70" aria-hidden="true" />
            </div>
            <h2
              className="mt-2 font-heading text-3xl font-medium leading-[1.08] md:text-4xl lg:text-[2.75rem]"
              style={{ color: 'var(--story-fg)' }}
            >
              Inside Your Custom Bouquet
            </h2>
            <p
              className="mx-auto mt-1.5 max-w-[54ch] text-xs font-medium md:text-sm"
              style={{ color: 'var(--story-muted)' }}
            >
              Explore each element, see what it is, and learn how you can
              personalise it in the NEK Studio.
            </p>
          </div>

          {/* Center Three-Column Editorial Stage */}
          <div className="nek-container relative z-10 my-auto w-full py-2">
            <div className="grid grid-cols-12 items-center gap-4 lg:gap-8">
              {/* Left Column: NEK Studio Explanation & Features */}
              <div className="col-span-4 flex flex-col justify-center self-center lg:col-span-4">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`left-stage-${stage.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{
                      opacity: 0,
                      y: exitY,
                      transition: { duration: reducedMotion ? 0.01 : 0.2, ease: 'easeOut' },
                    }}
                  >
                    <motion.p
                      {...itemMotion(0, 0.46)}
                      className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                      style={{ color: 'var(--story-label)' }}
                    >
                      NEK Studio
                    </motion.p>
                    <motion.h3
                      {...itemMotion(0.06, 0.52)}
                      className="mt-2.5 font-heading text-2xl font-medium leading-[1.12] md:text-[1.85rem] lg:text-[2.35rem] xl:text-[2.6rem]"
                      style={{ color: 'var(--story-fg)' }}
                    >
                      {stage.leftTitle}
                    </motion.h3>
                    <motion.p
                      {...itemMotion(0.12, 0.52)}
                      className="mt-3 max-w-[34ch] text-xs leading-[1.7] md:text-sm lg:text-[0.9375rem]"
                      style={{ color: 'var(--story-muted)' }}
                    >
                      {stage.leftDescription}
                    </motion.p>

                    {/* Three Feature Highlights on Stage 01 */}
                    {stage.showFeatures && (
                      <motion.ul
                        {...itemMotion(0.18, 0.54)}
                        className="mt-5 space-y-3 border-t pt-4"
                        style={{ borderColor: 'var(--story-track)' }}
                      >
                        {STUDIO_FEATURES.map((feat, idx) => (
                          <motion.li
                            key={feat.id}
                            {...itemMotion(0.2 + idx * 0.06, 0.48)}
                            className="flex items-start gap-3"
                          >
                            <span
                              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brass/35"
                            >
                              <FeatureIcon id={feat.id} />
                            </span>
                            <div>
                              <p
                                className="text-xs font-semibold lg:text-[0.8125rem]"
                                style={{ color: 'var(--story-fg)' }}
                              >
                                {feat.title}
                              </p>
                              <p
                                className="text-[11px] leading-snug lg:text-xs"
                                style={{ color: 'var(--story-muted)' }}
                              >
                                {feat.description}
                              </p>
                            </div>
                          </motion.li>
                        ))}
                      </motion.ul>
                    )}

                    {/* Final Stage CTA */}
                    {stage.showCTA && (
                      <motion.div {...itemMotion(0.18, 0.52)} className="mt-6">
                        <Link
                          to="/studio"
                          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
                          style={{
                            backgroundColor: 'var(--story-cta-bg)',
                            color: 'var(--story-cta-fg)',
                          }}
                        >
                          <span>Create your own bouquet</span>
                          <ArrowUpRightIcon />
                        </Link>
                      </motion.div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Center Column: Interactive 3D Bouquet */}
              <div className="col-span-4 flex items-center justify-center self-center lg:col-span-4">
                {webglSupported ? (
                  <Suspense
                    fallback={
                      <div className="flex h-[380px] w-full items-center justify-center lg:h-[460px]">
                        <span
                          className="text-xs tracking-[0.14em]"
                          style={{ color: 'var(--story-muted)' }}
                        >
                          Loading bouquet preview...
                        </span>
                      </div>
                    }
                  >
                    <SunflowerStoryScene
                      progressRef={progressRef}
                      reducedMotion={reducedMotion}
                      subscribeProgress={subscribeProgress}
                      fallback={
                        <div className="flex h-[360px] items-center justify-center text-center">
                          <p
                            className="font-heading text-2xl"
                            style={{ color: 'var(--story-fg)' }}
                          >
                            Handcrafted Crochet Bouquet
                          </p>
                        </div>
                      }
                      className="h-[min(58vh,480px)] w-full lg:h-[min(64vh,560px)]"
                    />
                  </Suspense>
                ) : (
                  <div className="flex h-[360px] items-center justify-center rounded-2xl border border-brass/25 p-6 text-center">
                    <p
                      className="font-heading text-2xl"
                      style={{ color: 'var(--story-fg)' }}
                    >
                      Handcrafted Crochet Bouquet
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Component Title & Explanation */}
              <div className="col-span-4 flex flex-col justify-center self-center lg:col-span-4 lg:pl-6 xl:pl-10">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`right-stage-${stage.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{
                      opacity: 0,
                      y: exitY,
                      transition: { duration: reducedMotion ? 0.01 : 0.2, ease: 'easeOut' },
                    }}
                  >
                    <motion.div
                      {...itemMotion(0, 0.46)}
                      className="flex items-center gap-3"
                    >
                      <span
                        className="rounded-full border border-brass/65 px-3 py-1 text-[11px] font-semibold tracking-[0.16em]"
                        style={{ color: 'var(--story-label)' }}
                      >
                        {stage.number}
                      </span>
                    </motion.div>
                    <motion.p
                      {...itemMotion(0.05, 0.48)}
                      className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em]"
                      style={{ color: 'var(--story-label)' }}
                    >
                      {stage.rightLabel}
                    </motion.p>
                    <motion.h3
                      {...itemMotion(0.11, 0.52)}
                      className="mt-2 font-heading text-2xl font-medium leading-[1.12] md:text-[1.9rem] lg:text-[2.35rem] xl:text-[2.65rem]"
                      style={{ color: 'var(--story-fg)' }}
                    >
                      {stage.rightTitle}
                    </motion.h3>
                    <motion.p
                      {...itemMotion(0.17, 0.52)}
                      className="mt-3 max-w-[34ch] text-xs leading-[1.7] md:text-sm lg:text-[0.9375rem]"
                      style={{ color: 'var(--story-muted)' }}
                    >
                      {stage.rightDescription}
                    </motion.p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Bottom 8-Step Horizontal Timeline Progress Indicator */}
          <div className="nek-container relative z-10 w-full">
            <div className="mx-auto max-w-4xl">
              <div className="relative flex items-center justify-between">
                {/* Base hairline track */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-[7px] h-[1.5px]"
                  style={{ backgroundColor: 'var(--story-track)' }}
                />
                {/* Dynamic filled progress line */}
                <div
                  aria-hidden="true"
                  className="absolute left-0 right-0 top-[7px] h-[1.5px] overflow-hidden"
                >
                  <div
                    ref={progressBarRef}
                    className="h-full w-full origin-left bg-brass"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </div>

                {BOUQUET_STORY_STAGES.map((s, idx) => {
                  const isCurrent = idx === activeStage;
                  const isDone = idx < activeStage;
                  return (
                    <div
                      key={s.id}
                      className="relative z-10 flex flex-col items-center gap-2"
                    >
                      <span
                        className={`h-3.5 w-3.5 rounded-full border-2 transition-colors duration-300 ${
                          isCurrent
                            ? 'border-brass bg-brass shadow-[0_0_0_4px_rgba(178,138,85,0.22)]'
                            : isDone
                              ? 'border-brass'
                              : 'border-sage-green/60'
                        }`}
                        style={
                          isCurrent
                            ? undefined
                            : { backgroundColor: 'var(--story-dot-bg)' }
                        }
                        aria-hidden="true"
                      />
                      <span
                        className={`text-[10px] font-medium tracking-[0.06em] transition-opacity duration-300 lg:text-[11px] ${
                          isCurrent
                            ? 'opacity-100'
                            : isDone
                              ? 'opacity-80'
                              : 'opacity-55'
                        }`}
                        style={{
                          color: isCurrent
                            ? 'var(--story-fg)'
                            : 'var(--story-muted)',
                        }}
                      >
                        {s.stepLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
