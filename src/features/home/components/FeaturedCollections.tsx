import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchActiveCategories,
  fetchActiveProductCountsByCategory,
  type DbCategory,
} from '@/services/catalogueService';

// Preferred editorial ordering when display_order values tie
const PREFERRED_SLUG_ORDER = [
  'flower-bouquets',
  'keychains',
  'gift-containers',
  'single-flowers',
  'table-items',
];

function sortCategoriesForGallery(items: DbCategory[]): DbCategory[] {
  return [...items].sort((a, b) => {
    const orderDiff = (a.display_order ?? 0) - (b.display_order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    const idxA = PREFERRED_SLUG_ORDER.indexOf(a.slug);
    const idxB = PREFERRED_SLUG_ORDER.indexOf(b.slug);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.name.localeCompare(b.name);
  });
}

function wrapSignedDelta(i: number, current: number, count: number): number {
  let d = ((i - current) % count + count) % count;
  if (d > count / 2) d -= count;
  return d;
}

function LayersIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-muted"
    >
      <path
        d="M12 3L20 7.5L12 12L4 7.5L12 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M4 12L12 16.5L20 12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 16.5L12 21L20 16.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M12.5 8H3.5M3.5 8L7.5 4M3.5 8L7.5 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8H12.5M12.5 8L8.5 4M12.5 8L8.5 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Interactive 3D Circular Collection Gallery inspired by React Bits CircularGallery.
 * Built with GPU-composited CSS 3D cylindrical transforms + rAF inertia physics:
 * - Zero extra WebGL context or third-party dependencies.
 * - Continuous circular dragging (mouse, touch, horizontal trackpad).
 * - Smooth momentum inertia and soft settle to nearest centered card.
 * - No auto-scroll, no hover card expansion, full keyboard & reduced-motion support.
 */
export function FeaturedCollections() {
  const [categories, setCategories] = useState<DbCategory[]>([]);
  const [productCounts, setProductCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Continuous physics state stored in refs (zero React re-renders per frame)
  const positionRef = useRef(0);
  const targetRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragRef = useRef({
    startX: 0,
    startPos: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
  });
  const activeIdxRef = useRef(0);
  const rafRef = useRef(0);
  const startLoopRef = useRef<() => void>(() => {});

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchActiveCategories(),
      fetchActiveProductCountsByCategory().catch(() => ({})),
    ])
      .then(([cats, counts]) => {
        if (!active) return;
        setCategories(sortCategoriesForGallery(cats));
        setProductCounts(counts);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Unable to load collections.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const applyTransforms = useCallback(() => {
    const count = categories.length;
    const stage = stageRef.current;
    if (count === 0 || !stage) return;

    const stageW = stage.clientWidth;
    const isMobile = stageW < 640;
    const isTablet = stageW >= 640 && stageW < 1024;

    // Cylindrical radius & perspective tuned cleanly per viewport
    const spreadX = isMobile
      ? Math.min(255, stageW * 0.68)
      : isTablet
        ? Math.min(310, stageW * 0.38)
        : Math.min(330, stageW * 0.25);
    const depthZ = isMobile ? 120 : isTablet ? 160 : 210;
    const maxAngleDeg = isMobile ? 26 : isTablet ? 24 : 22;

    const current = positionRef.current;
    let closestIdx = 0;
    let closestDist = Infinity;

    for (let i = 0; i < count; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      const delta = wrapSignedDelta(i, current, count);
      const absDelta = Math.abs(delta);

      if (absDelta < closestDist) {
        closestDist = absDelta;
        closestIdx = i;
      }

      // Smooth focus weight [0..1] peaking when card is dead-center
      const focus = Math.max(0, 1 - absDelta / 2.2);
      const angleRad = delta * (maxAngleDeg * (Math.PI / 180));

      const tx = delta * spreadX;
      const tz = -Math.min(absDelta * absDelta, 4.2) * (depthZ * 0.32);
      const rotY = -(angleRad * (180 / Math.PI)) * 0.92;
      const scale = isMobile
        ? 0.84 + focus * 0.16
        : 0.78 + focus * 0.26;
      const opacity = isMobile
        ? Math.max(0.32, 0.52 + focus * 0.48)
        : Math.max(0.45, 0.52 + focus * 0.48);

      el.style.transform = `translate(-50%, -50%) translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(Math.round(10 + focus * 40));
    }

    if (closestIdx !== activeIdxRef.current) {
      activeIdxRef.current = closestIdx;
      setActiveIndex(closestIdx);
    }
  }, [categories.length]);

  useEffect(() => {
    const startLoop = () => {
      if (rafRef.current) return;

      let lastTime = performance.now();
      const tick = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        if (!isDraggingRef.current) {
          if (reducedMotion) {
            positionRef.current = targetRef.current;
            velocityRef.current = 0;
          } else if (Math.abs(velocityRef.current) > 0.04) {
            // Natural momentum inertia decay after drag release
            positionRef.current += velocityRef.current * dt;
            velocityRef.current *= Math.pow(0.06, dt);
            targetRef.current = Math.round(positionRef.current);
          } else {
            // Gentle spring ease to the nearest centered card
            const diff = targetRef.current - positionRef.current;
            if (Math.abs(diff) < 0.002) {
              positionRef.current = targetRef.current;
              velocityRef.current = 0;
              applyTransforms();
              rafRef.current = 0;
              return;
            }
            positionRef.current += diff * Math.min(1, dt * 8.5);
          }
        }

        applyTransforms();
        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    };

    startLoopRef.current = startLoop;
    applyTransforms();

    const onResize = () => applyTransforms();
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [applyTransforms, reducedMotion]);

  const stepBy = useCallback(
    (delta: number) => {
      if (categories.length === 0) return;
      velocityRef.current = 0;
      targetRef.current = Math.round(targetRef.current) + delta;
      startLoopRef.current();
    },
    [categories.length]
  );

  const goToIndex = useCallback(
    (idx: number) => {
      const count = categories.length;
      if (count === 0) return;
      velocityRef.current = 0;
      const d = wrapSignedDelta(idx, positionRef.current, count);
      targetRef.current = positionRef.current + d;
      startLoopRef.current();
    },
    [categories.length]
  );

  // Pointer dragging (mouse & touch)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isDraggingRef.current = true;
    velocityRef.current = 0;
    dragRef.current = {
      startX: e.clientX,
      startPos: positionRef.current,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false,
    };
    startLoopRef.current();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const stage = stageRef.current;
    const widthUnit = stage ? Math.max(220, Math.min(340, stage.clientWidth * 0.28)) : 280;

    const deltaX = e.clientX - dragRef.current.startX;
    if (Math.abs(deltaX) > 6) {
      dragRef.current.moved = true;
    }

    const now = performance.now();
    const dt = Math.max(1, now - dragRef.current.lastTime) / 1000;
    const instDx = e.clientX - dragRef.current.lastX;
    velocityRef.current = -(instDx / widthUnit) / dt * 0.55;

    dragRef.current.lastX = e.clientX;
    dragRef.current.lastTime = now;

    positionRef.current = dragRef.current.startPos - deltaX / widthUnit;
    targetRef.current = Math.round(positionRef.current);
  };

  const handlePointerEnd = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    // Clamp runaway flick velocity for smooth control
    velocityRef.current = Math.max(-5, Math.min(5, velocityRef.current));
    startLoopRef.current();
  };

  // Horizontal trackpad scrolling support (never hijacks vertical page scroll)
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return;
    e.preventDefault();
    velocityRef.current = 0;
    positionRef.current += e.deltaX / 360;
    targetRef.current = Math.round(positionRef.current);
    startLoopRef.current();
  };

  const handleCardClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (dragRef.current.moved) {
      e.preventDefault();
      dragRef.current.moved = false;
    }
  };

  return (
    <section
      aria-label="Discover Our Collections"
      className="relative overflow-hidden bg-[radial-gradient(circle_at_50%_48%,#2F4B3E_0%,#263C32_48%,#1D2F27_100%)] py-16 text-ivory-cream sm:py-20 lg:py-24"
    >
      {/* Subtle Corner Botanical Leaf Accents */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-5 -top-4 hidden h-44 w-44 text-sage-green/25 md:block"
        viewBox="0 0 180 180"
        fill="none"
      >
        <path d="M-8 -6C28 28 54 58 76 112" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M18 22C42 18 58 26 66 42C44 46 28 38 18 22Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="0.9" />
        <path d="M42 54C66 48 84 56 94 74C70 78 52 70 42 54Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="0.9" />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 -top-4 hidden h-44 w-44 text-sage-green/25 md:block"
        viewBox="0 0 180 180"
        fill="none"
      >
        <path d="M188 -6C152 28 126 58 104 112" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M162 22C138 18 122 26 114 42C136 46 152 38 162 22Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="0.9" />
      </svg>

      {/* Editorial Section Header */}
      <div className="nek-container relative z-10 text-center">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-brass/70" aria-hidden="true" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brass sm:text-xs">
            Curated with love &middot; NEK
          </p>
          <span className="h-px w-8 bg-brass/70" aria-hidden="true" />
        </div>
        <h2 className="mt-3 font-heading text-3xl font-medium leading-[1.08] tracking-[-0.01em] text-ivory-cream sm:text-4xl lg:text-[3rem]">
          Discover Our Collections
        </h2>
        <p className="mx-auto mt-2.5 max-w-[50ch] text-sm font-medium leading-relaxed text-ivory-cream/75 sm:text-base">
          Little details, thoughtfully created to make every moment special.
        </p>
      </div>

      {/* 3D Cylindrical Circular Gallery Stage */}
      <div className="relative z-10 mt-10 sm:mt-12">
        {loading ? (
          <div
            className="flex h-[390px] items-center justify-center sm:h-[430px] lg:h-[460px]"
            aria-label="Loading collections"
          >
            <div className="h-[340px] w-[268px] animate-pulse rounded-3xl border border-ivory-cream/15 bg-ivory-cream/[0.06] sm:w-[292px] lg:w-[308px]" />
          </div>
        ) : error ? (
          <div className="nek-container text-center">
            <p className="text-sm text-ivory-cream/80">{error}</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="nek-container text-center">
            <p className="text-sm text-ivory-cream/75">
              Collections are being updated. Please check back soon.
            </p>
          </div>
        ) : (
          <>
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerLeave={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onWheel={handleWheel}
              className="relative mx-auto h-[390px] w-full cursor-grab select-none overflow-hidden active:cursor-grabbing sm:h-[430px] lg:h-[465px]"
              style={{
                perspective: '1300px',
                touchAction: 'pan-y',
              }}
            >
              {/* Subtle cylindrical floor reflection arc */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 left-1/2 h-16 w-[84%] max-w-[1160px] -translate-x-1/2 rounded-[100%] border-b border-brass/25 bg-[radial-gradient(ellipse_at_center,rgba(255,253,249,0.08)_0%,rgba(38,60,50,0)_72%)]"
              />

              {categories.map((category, idx) => {
                const count = productCounts[category.id];
                const countLabel =
                  typeof count === 'number'
                    ? `${String(count).padStart(2, '0')} ${count === 1 ? 'design' : 'designs'}`
                    : null;
                const isFocused = idx === activeIndex;

                return (
                  <div
                    key={category.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    className="absolute left-1/2 top-1/2 w-[262px] will-change-transform sm:w-[288px] lg:w-[308px]"
                  >
                    <Link
                      to={`/collections/${category.slug}`}
                      onClick={handleCardClick}
                      draggable={false}
                      className={`group flex h-[358px] w-full flex-col overflow-hidden rounded-3xl border bg-surface p-3 shadow-[0_22px_48px_-18px_rgba(12,20,16,0.48)] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:h-[386px] sm:p-3.5 lg:h-[404px] ${
                        isFocused
                          ? 'border-brass/50'
                          : 'border-ivory-cream/70 hover:border-brass/40'
                      }`}
                    >
                      <div className="relative h-[190px] w-full shrink-0 overflow-hidden rounded-2xl bg-ivory-cream sm:h-[212px] lg:h-[224px]">
                        {category.banner_image_url ? (
                          <img
                            src={category.banner_image_url}
                            alt={category.name}
                            width={480}
                            height={360}
                            loading="lazy"
                            draggable={false}
                            className="h-full w-full object-cover object-center"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center p-6">
                            <span className="text-center font-heading text-xl text-warm-taupe">
                              {category.name}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
                        <h3 className="font-heading text-2xl font-medium leading-tight text-charcoal lg:text-[1.65rem]">
                          {category.name}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted sm:text-[0.8125rem]">
                          {category.description ?? ''}
                        </p>

                        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                          {countLabel ? (
                            <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-muted sm:text-xs">
                              <LayersIcon />
                              <span>{countLabel}</span>
                            </span>
                          ) : (
                            <span aria-hidden="true" />
                          )}

                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition-colors duration-300 sm:text-xs ${
                              isFocused
                                ? 'bg-botanical text-ivory-cream'
                                : 'bg-ivory-cream text-charcoal'
                            }`}
                          >
                            <span>Explore</span>
                            <span aria-hidden="true">&rarr;</span>
                          </span>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* Circular Gallery Controls & Progress Dots */}
            <div className="nek-container mt-4 flex items-center justify-center gap-5 sm:gap-7">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label="Previous collection"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory-cream/25 bg-ivory-cream/[0.06] text-ivory-cream transition-colors duration-200 hover:border-brass hover:bg-ivory-cream/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:h-11 sm:w-11"
              >
                <ArrowLeftIcon />
              </button>

              <div
                className="flex items-center gap-2.5"
                role="tablist"
                aria-label="Collection gallery indicator"
              >
                {categories.map((category, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Center ${category.name}`}
                      onClick={() => goToIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${
                        isActive
                          ? 'w-5 bg-ivory-cream'
                          : 'w-2 bg-ivory-cream/30 hover:bg-ivory-cream/55'
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label="Next collection"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ivory-cream/25 bg-ivory-cream/[0.06] text-ivory-cream transition-colors duration-200 hover:border-brass hover:bg-ivory-cream/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:h-11 sm:w-11"
              >
                <ArrowRightIcon />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
