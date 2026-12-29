import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ANATOMY_CALLOUTS, STORY_STAGES } from '../data/storytellingContent';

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

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

// Warm Ivory (#F7F3ED) ↔ Deep Botanical (#263C32)
const IVORY_RGB: [number, number, number] = [247, 243, 237];
const BOTANICAL_RGB: [number, number, number] = [38, 60, 50];
// Charcoal (#302B27) ↔ Soft White (#FFFDF9)
const CHARCOAL_RGB: [number, number, number] = [48, 43, 39];
const WHITE_RGB: [number, number, number] = [255, 253, 249];
// Muted (#766F68) ↔ Soft Sage Ivory (#D2D6CC)
const MUTED_LIGHT_RGB: [number, number, number] = [118, 111, 104];
const MUTED_DARK_RGB: [number, number, number] = [210, 214, 204];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Discrete 6-stage boundaries aligned strictly with SunflowerStoryScene transforms
function getStageIndex(progress: number): number {
  if (progress < 0.14) return 0; // Complete Flower
  if (progress < 0.3) return 1; // Petals
  if (progress < 0.46) return 2; // Centre
  if (progress < 0.62) return 3; // Calyx
  if (progress < 0.8) return 4; // Leaves and Stem
  return 5; // Complete Creation (Reassembly)
}

/**
 * Scroll-driven 3D sunflower storytelling section placed immediately after the Hero.
 * - Completely unmounted on mobile (<768px) with zero empty space or WebGL Canvas.
 * - Desktop & Tablet (≥768px): vertically centered 3-column / 2-column sticky stage
 *   with discrete step-by-step exploded anatomy driven by demand-rendered R3F.
 */
export function SunflowerStorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const listenersRef = useRef<Set<(p: number) => void>>(new Set());
  const isInViewportRef = useRef(false);

  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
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

  // Track viewport intersection only when mounted on desktop/tablet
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

  // rAF-throttled scroll progress updater (zero per-pixel React state updates)
  useEffect(() => {
    if (!isDesktopOrTablet) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const section = sectionRef.current;
      const sticky = stickyRef.current;
      if (!section || !sticky) return;

      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = clamp01(-rect.top / scrollable);

      if (Math.abs(raw - progressRef.current) < 0.0005 && rect.top !== 0) {
        return;
      }

      progressRef.current = raw;

      // Smoothly transition background Warm Ivory → Deep Botanical → Warm Ivory
      const enterGreen = smoothstep(0.0, 0.14, raw);
      const exitGreen = 1 - smoothstep(0.86, 1.0, raw);
      const greenMix = enterGreen * exitGreen;

      sticky.style.backgroundColor = lerpColor(IVORY_RGB, BOTANICAL_RGB, greenMix);
      sticky.style.setProperty('--story-text', lerpColor(CHARCOAL_RGB, WHITE_RGB, greenMix));
      sticky.style.setProperty(
        '--story-muted',
        lerpColor(MUTED_LIGHT_RGB, MUTED_DARK_RGB, greenMix)
      );
      sticky.style.setProperty('--story-halo', `${(greenMix * 0.22).toFixed(3)}`);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${raw.toFixed(4)})`;
      }

      // Discrete stage index updates only on step boundaries (max 5 times total)
      const nextStage = getStageIndex(raw);
      setActiveStage((prev) => (prev === nextStage ? prev : nextStage));

      // Push progress directly to 3D scene refs + invalidate()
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

  // Completely omit the section (DOM + WebGL Canvas) on mobile (<768px)
  if (!isDesktopOrTablet) {
    return null;
  }

  const stage = STORY_STAGES[activeStage] ?? STORY_STAGES[0];

  return (
    <section
      ref={sectionRef}
      aria-label="Sunflower Craftsmanship Story"
      className="relative"
    >
      <div className="h-[420vh] lg:h-[480vh]">
        <div
          ref={stickyRef}
          className="sticky top-0 flex h-screen w-full items-center overflow-hidden"
          style={{
            backgroundColor: '#F7F3ED',
            ['--story-text' as string]: '#302B27',
            ['--story-muted' as string]: '#766F68',
            ['--story-halo' as string]: '0',
          }}
        >
          {/* Subtle radial atelier lighting behind the 3D sunflower */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full lg:h-[680px] lg:w-[680px]"
            style={{
              background:
                'radial-gradient(circle, rgba(255,253,249,var(--story-halo)) 0%, rgba(138,146,126,0.06) 46%, rgba(38,60,50,0) 74%)',
            }}
          />

          {/* Subtle corner botanical leaves */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -left-4 -top-4 h-40 w-40 text-sage-green/25 lg:h-52 lg:w-52"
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
          </svg>

          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-4 -right-4 h-40 w-40 text-sage-green/25 lg:h-52 lg:w-52"
            viewBox="0 0 180 180"
            fill="none"
          >
            <path
              d="M188 186C152 152 126 122 104 68"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M162 158C138 162 122 154 114 138C136 134 152 142 162 158Z"
              fill="currentColor"
              fillOpacity="0.22"
              stroke="currentColor"
              strokeWidth="0.9"
            />
          </svg>

          <div className="nek-container relative z-10 flex h-full w-full items-center py-10 lg:py-12">
            {/* Balanced 3-column grid (2 columns on tablet) with every column vertically centered */}
            <div className="grid w-full grid-cols-12 items-center gap-6 lg:gap-10">
              {/* Left Column: Vertically Centered Stage Copy & Progress */}
              <div className="col-span-5 flex flex-col justify-center self-center lg:col-span-4">
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-brass/60 px-3 py-1 text-[11px] font-medium tracking-[0.16em] text-brass">
                    {stage.number}
                  </span>
                  <span
                    className="text-[11px] font-medium uppercase tracking-[0.2em]"
                    style={{ color: 'var(--story-muted)' }}
                  >
                    {stage.label}
                  </span>
                </div>

                <h2
                  key={stage.number}
                  className="mt-5 font-heading text-3xl font-medium leading-[1.08] tracking-[-0.01em] transition-opacity duration-300 md:text-[2.3rem] lg:text-[2.95rem] xl:text-[3.35rem]"
                  style={{ color: 'var(--story-text)' }}
                >
                  {stage.heading}
                </h2>

                <p
                  className="mt-4 max-w-[36ch] text-sm leading-[1.7] transition-opacity duration-300 lg:text-[0.95rem]"
                  style={{ color: 'var(--story-muted)' }}
                >
                  {stage.description}
                </p>

                {/* Minimal 6-Segment Scroll Progress Bar */}
                <div className="mt-8">
                  <div className="h-[2px] w-full max-w-[220px] overflow-hidden rounded-full bg-brass/25">
                    <div
                      ref={progressBarRef}
                      className="h-full w-full origin-left rounded-full bg-brass"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    {STORY_STAGES.map((s, idx) => (
                      <span
                        key={s.number}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === activeStage
                            ? 'w-6 bg-brass'
                            : idx < activeStage
                              ? 'w-2 bg-brass/60'
                              : 'w-2 bg-brass/25'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Center Column: Vertically Centered Demand-Rendered 3D Sunflower */}
              <div className="col-span-7 flex items-center justify-center self-center lg:col-span-4">
                {webglSupported ? (
                  <Suspense
                    fallback={
                      <div className="flex h-[560px] w-full items-center justify-center">
                        <span
                          className="text-xs tracking-[0.14em]"
                          style={{ color: 'var(--story-muted)' }}
                        >
                          Loading craft preview...
                        </span>
                      </div>
                    }
                  >
                    <SunflowerStoryScene
                      progressRef={progressRef}
                      reducedMotion={reducedMotion}
                      subscribeProgress={subscribeProgress}
                      fallback={
                        <div className="flex h-[460px] items-center justify-center text-center">
                          <p
                            className="font-heading text-2xl"
                            style={{ color: 'var(--story-text)' }}
                          >
                            Handcrafted Crochet Sunflower
                          </p>
                        </div>
                      }
                      className="h-[min(78vh,620px)] w-full lg:h-[min(84vh,720px)]"
                    />
                  </Suspense>
                ) : (
                  <div className="flex h-[420px] items-center justify-center rounded-2xl border border-brass/25 p-8 text-center">
                    <p
                      className="font-heading text-2xl"
                      style={{ color: 'var(--story-text)' }}
                    >
                      Handcrafted Crochet Sunflower
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column (Desktop ≥1024px): Vertically Centered Component Guide */}
              <div className="hidden lg:col-span-4 lg:flex lg:flex-col lg:justify-center lg:self-center lg:pl-6 xl:pl-10">
                <p
                  className="mb-5 text-[10px] font-medium uppercase tracking-[0.22em]"
                  style={{ color: 'var(--story-muted)' }}
                >
                  Component Guide
                </p>
                <ul className="space-y-5">
                  {ANATOMY_CALLOUTS.map((item) => {
                    const isActive = item.stages.includes(activeStage);
                    return (
                      <li
                        key={item.id}
                        className={`flex items-start gap-3.5 transition-opacity duration-300 ${
                          isActive ? 'opacity-100' : 'opacity-40'
                        }`}
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full transition-colors duration-300 ${
                            isActive ? 'bg-brass' : 'bg-sage-green/50'
                          }`}
                          aria-hidden="true"
                        />
                        <div>
                          <p
                            className="font-heading text-lg font-medium leading-tight"
                            style={{ color: 'var(--story-text)' }}
                          >
                            {item.title}
                          </p>
                          <p
                            className="mt-0.5 text-xs leading-relaxed"
                            style={{ color: 'var(--story-muted)' }}
                          >
                            {item.detail}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
