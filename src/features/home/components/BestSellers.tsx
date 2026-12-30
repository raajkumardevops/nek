import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import {
  fetchActiveProducts,
  getPrimaryProductImage,
  type DbProduct,
} from '@/services/catalogueService';
import { formatCurrencyPrice } from '@/services/settingsService';
import {
  ScrollStack,
  ScrollStackItem,
} from '@/features/home/components/best-sellers/ScrollStack';
import {
  TiltedCard,
  TiltedCardLayer,
} from '@/features/home/components/best-sellers/TiltedCard';

function CrownIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="text-botanical"
    >
      <path d="M3 18L4.8 7.5L9.5 12L12 5L14.5 12L19.2 7.5L21 18H3Z" />
    </svg>
  );
}

function FlipIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 12A8 8 0 1 1 17.7 6.4M20 12V7M20 12H15"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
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

function FlipBackIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 12A8 8 0 1 1 6.3 17.6M4 12V7M4 12H9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HandmadeIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-brass"
    >
      <path
        d="M12 3.5C8.5 7 6.5 10.2 6.5 13C6.5 16 9 18.5 12 18.5C15 18.5 17.5 16 17.5 13C17.5 10.2 15.5 7 12 3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M12 20.5V9.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function InfinityIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-brass"
    >
      <path
        d="M18.178 8c5.096 0 5.096 8 0 8-5.095 0-7.133-8-12.739-8-4.585 0-4.585 8 0 8 5.606 0 7.644-8 12.74-8z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GiftSmallIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-brass"
    >
      <rect
        x="4"
        y="10"
        width="16"
        height="10"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3 7H21V10H3V7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M12 7V20" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 7C10.5 4.2 8 3.6 7.5 5C7 6.4 9.5 7 12 7ZM12 7C13.5 4.2 16 3.6 16.5 5C17 6.4 14.5 7 12 7Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const BACK_FEATURES = [
  { id: 'handmade', label: 'Handmade', icon: HandmadeIcon },
  { id: 'lasting', label: 'Long Lasting', icon: InfinityIcon },
  { id: 'gift', label: 'Perfect Gift', icon: GiftSmallIcon },
] as const;

interface StackProductCardProps {
  product: DbProduct;
  index: number;
  total: number;
  isFlipped: boolean;
  hasFailedImage: boolean;
  isMobile: boolean;
  formattedPrice: string;
  onSetFlip: (id: string, next: boolean) => void;
  onImageError: (id: string) => void;
}

function StackProductCard({
  product,
  index,
  total,
  isFlipped,
  hasFailedImage,
  isMobile,
  formattedPrice,
  onSetFlip,
  onImageError,
}: StackProductCardProps) {
  const imageUrl = getPrimaryProductImage(product);
  const showImage = Boolean(imageUrl) && !hasFailedImage;
  const num = String(index + 1).padStart(2, '0');
  const totalLabel = String(total).padStart(2, '0');
  const categoryName = product.categories?.name || 'Signature Edit';
  const captionText = product.categories?.name
    ? `${product.name} — ${product.categories.name}`
    : product.name;

  const frontFace = (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[28px] border border-[#DEC9C6] bg-[#FFFDF9]">
      {/* Peeking Top Archive Header Strip (remains legible on buried cards) */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-4 border-b border-[#DEC9C6]/80 bg-[#EBD9D7] px-5 sm:h-11 sm:px-7">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 font-body text-xs font-semibold tabular-nums text-[#B28A55]">
            {num}
          </span>
          <span
            className="h-3.5 w-px shrink-0 bg-[#302B27]/18"
            aria-hidden="true"
          />
          <span className="truncate font-body text-[11px] font-medium uppercase tracking-[0.16em] text-[#5E544F]">
            {categoryName}
          </span>
        </div>
        <span className="truncate font-heading text-sm font-medium text-[#302B27] sm:text-base">
          {product.name}
        </span>
      </div>

      {/* Neat Editorial Split Body: Framed Gallery Mat (Left/Top) + Atelier Info (Right/Bottom) */}
      <div className="flex min-h-0 flex-1 flex-col gap-3 p-3.5 sm:p-5 md:flex-row md:items-stretch md:gap-7 lg:gap-9 lg:p-6">
        {/* Framed Gallery Image Mat (matches real square bouquet photos cleanly!) */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-[20px] border border-[#E6DCD4] bg-[#F3ECE4] md:w-[50%] md:flex-none lg:w-[49%]">
          {/* Subtle warm radial light behind bouquet */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,253,249,0.75)_0%,rgba(235,217,215,0.28)_68%,rgba(229,218,210,0.45)_100%)]"
          />

          {showImage ? (
            <TiltedCardLayer
              depth={-8}
              className="flex items-center justify-center p-2.5 sm:p-4"
            >
              <img
                src={imageUrl}
                alt={product.name}
                width={900}
                height={900}
                draggable={false}
                loading={index === 0 ? 'eager' : 'lazy'}
                onError={() => onImageError(product.id)}
                className="h-full w-full rounded-[14px] object-contain object-center drop-shadow-[0_12px_24px_rgba(48,43,39,0.14)]"
              />
            </TiltedCardLayer>
          ) : (
            <span className="relative z-10 p-6 text-center font-heading text-2xl text-brass">
              {product.name}
            </span>
          )}

          {/* Top-left floating BESTSELLER badge with subtle 3D parallax */}
          <span
            className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#E6DCD4] bg-[#FFFDF9]/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#302B27] shadow-sm backdrop-blur-sm sm:left-4 sm:top-4 sm:text-[10.5px]"
            style={{
              transform:
                'translate3d(calc(var(--tc-px, 0) * 10px), calc(var(--tc-py, 0) * 10px), 0)',
            }}
          >
            <CrownIcon />
            <span>Bestseller</span>
          </span>
        </div>

        {/* Desktop & Tablet Editorial Showcase Panel */}
        <div className="hidden min-w-0 flex-1 flex-col justify-between py-2 pr-1 md:flex lg:py-4 lg:pr-3">
          <div className="flex items-center gap-3">
            <span className="h-px w-6 bg-brass/75" aria-hidden="true" />
            <p className="font-body text-[11px] font-semibold uppercase tracking-[0.22em] text-brass">
              {num} &middot; {categoryName}
            </p>
          </div>

          <div className="my-auto py-4">
            <h3 className="font-heading text-[2rem] font-semibold leading-[1.06] tracking-[-0.015em] text-[#302B27] lg:text-[2.55rem]">
              {product.name}
            </h3>
            {product.description && (
              <p className="mt-3.5 line-clamp-3 max-w-[36ch] font-body text-sm leading-relaxed text-[#6B615B]">
                {product.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#E6DCD4] pt-4 lg:pt-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#766F68]">
                Price
              </p>
              <p className="mt-0.5 text-2xl font-semibold leading-none text-[#302B27] lg:text-[1.75rem]">
                {formattedPrice}
              </p>
            </div>

            <span
              className="pointer-events-none inline-flex items-center gap-2 rounded-full border border-[#DEC9C6] bg-[#F7F3ED] px-4 py-2 text-xs font-semibold text-[#302B27] transition-colors duration-200"
              style={{
                transform:
                  'translate3d(calc(var(--tc-px, 0) * 6px), calc(var(--tc-py, 0) * 6px), 0)',
              }}
            >
              <span>View details</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#263C32] text-white">
                <FlipIcon />
              </span>
            </span>
          </div>
        </div>

        {/* Mobile Compact Footer Strip */}
        <div className="flex shrink-0 items-center justify-between gap-3 px-1 pb-0.5 pt-0.5 md:hidden">
          <div className="min-w-0">
            <h3 className="truncate font-heading text-xl font-semibold leading-tight text-[#302B27]">
              {product.name}
            </h3>
            <p className="mt-0.5 text-sm font-semibold text-[#302B27]">
              {formattedPrice}
            </p>
          </div>
          <span className="pointer-events-none inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DEC9C6] bg-[#F7F3ED] px-3 py-1.5 text-[11px] font-semibold text-[#302B27]">
            <span>Details</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#263C32] text-white">
              <FlipIcon />
            </span>
          </span>
        </div>
      </div>
    </div>
  );

  const backFace = (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[28px] border border-brass/35 bg-botanical text-ivory-cream">
      {/* Peeking Top Strip on Back Face */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-4 border-b border-ivory-cream/12 bg-[#1F3229] px-5 sm:h-11 sm:px-7">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brass sm:text-[11px]">
          The Art of Handmade
        </p>
        <span className="shrink-0 text-[11px] font-semibold tabular-nums tracking-[0.14em] text-ivory-cream/80 sm:text-xs">
          {num} / {totalLabel}
        </span>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col justify-between p-5 sm:p-8 lg:p-10">
        {/* Subtle ambient highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_0%,rgba(255,253,249,0.09)_0%,rgba(255,253,249,0)_55%)]"
        />

        {/* Delicate botanical rose line illustration */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-6 h-24 w-24 text-brass/25 sm:right-8 sm:top-8 sm:h-36 sm:w-36 sm:text-brass/30"
          viewBox="0 0 120 120"
          fill="none"
        >
          <path
            d="M60 22C74 22 86 34 86 48C86 64 72 74 60 74C48 74 34 64 34 48C34 34 46 22 60 22Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M60 34C68 34 74 40 74 48C74 56 66 62 60 62C54 62 46 56 46 48C46 42 52 38 58 40C62 42 62 48 58 50"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M60 74V112"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M60 92C48 88 40 80 38 72C48 76 56 82 60 92Z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
        </svg>

        {/* Product identity */}
        <div className="relative z-10 pr-16 sm:pr-32">
          {product.categories?.name && (
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-ivory-cream/70 sm:text-xs">
              {product.categories.name}
            </p>
          )}
          <h3 className="mt-1.5 font-heading text-[1.95rem] font-medium leading-[1.06] text-ivory-cream sm:mt-2 sm:text-[2.6rem] lg:text-[2.85rem]">
            {product.name}
          </h3>
          {product.description && (
            <p className="mt-2.5 line-clamp-3 max-w-[46ch] text-xs leading-relaxed text-ivory-cream/80 sm:mt-3.5 sm:text-sm lg:text-[0.95rem]">
              {product.description}
            </p>
          )}
        </div>

        {/* Handmade highlights */}
        <div className="relative z-10 grid max-w-lg grid-cols-3 gap-2.5 border-y border-ivory-cream/12 py-3 sm:gap-4 sm:py-4">
          {BACK_FEATURES.map(({ id, label, icon: Icon }) => (
            <div
              key={id}
              className="flex flex-col items-center gap-1.5 text-center sm:flex-row sm:justify-start sm:gap-2.5 sm:text-left"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-ivory-cream/15 bg-ivory-cream/[0.06] sm:h-10 sm:w-10">
                <Icon />
              </span>
              <span className="text-[10.5px] font-medium leading-tight text-ivory-cream/85 sm:text-xs">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Price, Explore CTA & Back to preview */}
        <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="shrink-0">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-brass sm:text-[10.5px]">
                Price
              </p>
              <p className="mt-0.5 text-2xl font-semibold leading-none text-ivory-cream sm:text-[2.15rem]">
                {formattedPrice}
              </p>
            </div>

            <span
              className="h-9 w-px shrink-0 bg-ivory-cream/20 sm:h-10"
              aria-hidden="true"
            />

            <Link
              to={`/product/${product.slug}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-ivory-cream px-5 text-xs font-semibold text-botanical transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:min-h-11 sm:gap-2 sm:px-6 sm:text-sm"
            >
              <span>Explore product</span>
              <ArrowUpRightIcon />
            </Link>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSetFlip(product.id, false);
            }}
            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-ivory-cream/80 transition-colors hover:text-ivory-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass sm:gap-2 sm:text-sm"
          >
            <FlipBackIcon />
            <span>Back to preview</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-[460px] w-full sm:h-[470px] lg:h-[510px]">
      <TiltedCard
        altText={product.name}
        captionText={captionText}
        containerWidth="100%"
        containerHeight="100%"
        imageWidth="100%"
        imageHeight="100%"
        radius={28}
        perspective={1250}
        rotateAmplitude={isMobile ? 0 : 6}
        scaleOnHover={isMobile ? 1 : 1.018}
        smoothness={0.62}
        glare={isMobile ? 0 : 0.45}
        glareColor="#FFFDF9"
        shadow={0.35}
        parallax={isMobile ? 0 : 0.9}
        showTooltip={!isMobile}
        intro={false}
        gyroscope={false}
        flipped={isFlipped}
        onFlip={(next) => onSetFlip(product.id, next)}
        backContent={backFace}
        style={
          {
            '--tc-shadow-color': 'rgba(48, 43, 39, 0.24)',
          } as CSSProperties
        }
      >
        {frontFace}
      </TiltedCard>
    </div>
  );
}

/**
 * Full-width interactive ScrollStack + TiltedCard Best Sellers showcase on Warm Ivory (#F7F3ED).
 * - Uses React Bits ScrollStack with native window scrolling (no scroll hijacking).
 * - Wraps each card in React Bits TiltedCard for glass hover glare, 3D tilt, depth parallax & spring flip.
 * - Displays up to 3 featured products fetched dynamically from Supabase.
 */
export function BestSellers() {
  const { settings } = useBusinessSettings();
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });

  useEffect(() => {
    const mobileMq = window.matchMedia('(max-width: 767px)');
    setIsMobile(mobileMq.matches);
    const onMobile = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mobileMq.addEventListener('change', onMobile);
    return () => mobileMq.removeEventListener('change', onMobile);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchActiveProducts({ featuredOnly: true });
        if (active) {
          setProducts(data.slice(0, 3));
          setFlippedIds({});
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load featured creations.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  // Preload featured product images once fetched for crisp first-paint stacking
  useEffect(() => {
    products.forEach((product) => {
      const url = getPrimaryProductImage(product);
      if (!url) return;
      const img = new Image();
      img.src = url;
    });
  }, [products]);

  const handleSetFlip = useCallback((id: string, next: boolean) => {
    setFlippedIds((prev) =>
      prev[id] === next ? prev : { ...prev, [id]: next }
    );
  }, []);

  const handleImageError = useCallback((id: string) => {
    setFailedImages((prev) =>
      prev[id] ? prev : { ...prev, [id]: true }
    );
  }, []);

  return (
    <section
      aria-label="Best Sellers"
      className="relative bg-ivory-cream pb-16 pt-20 text-charcoal sm:pb-20 sm:pt-24 lg:pb-28 lg:pt-28"
    >
      {/* Clean full-width editorial intro */}
      <div className="mx-auto w-full max-w-[920px] px-[18px] text-center sm:px-8">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-7 bg-brass/70" aria-hidden="true" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brass">
            NEK &middot; The Signature Edit
          </p>
          <span className="h-px w-7 bg-brass/70" aria-hidden="true" />
        </div>

        <h2 className="mt-4 font-heading text-[2.2rem] font-semibold leading-[1.06] tracking-[-0.015em] text-charcoal sm:text-[2.9rem] lg:text-[3.35rem]">
          Some favourites are made to last forever.
        </h2>

        <p className="mx-auto mt-3.5 max-w-[46ch] text-sm font-medium leading-relaxed text-muted sm:text-[0.95rem]">
          Scroll through our most-loved handmade creations. Tap any card to
          reveal its story.
        </p>
      </div>

      {/* Full-width ScrollStack product deck (no overflow: hidden on ancestors so sticky works!) */}
      <div className="mx-auto mt-10 w-full max-w-[960px] px-[18px] sm:mt-14 sm:px-8 lg:mt-16">
        {loading ? (
          <div className="space-y-6">
            <div className="h-[460px] w-full animate-pulse rounded-[28px] border border-border-subtle bg-surface sm:h-[470px] lg:h-[510px]" />
          </div>
        ) : error ? (
          <p className="rounded-2xl border border-border-subtle bg-surface px-6 py-10 text-center text-sm text-muted">
            {error}
          </p>
        ) : products.length === 0 ? (
          <p className="rounded-2xl border border-border-subtle bg-surface px-6 py-12 text-center text-sm text-muted">
            Our signature edit is being curated. Please check back soon.
          </p>
        ) : (
          <ScrollStack
            useWindowScroll
            smoothScroll={false}
            snap={false}
            itemDistance={isMobile ? 72 : 96}
            itemStackDistance={isMobile ? 36 : 44}
            stackPosition={isMobile ? 96 : 108}
            itemScale={0.035}
            baseScale={0.9}
            dimAmount={0.12}
            blurAmount={0}
            tiltAmount={isMobile ? 0 : 1.5}
            rotationAmount={0}
            holdDistance={isMobile ? 120 : 180}
          >
            {products.map((product, index) => {
              const formattedPrice =
                typeof product.price === 'number'
                  ? formatCurrencyPrice(
                      product.price,
                      settings.regional_settings
                    )
                  : 'Enquire';

              return (
                <ScrollStackItem key={product.id}>
                  <StackProductCard
                    product={product}
                    index={index}
                    total={products.length}
                    isFlipped={Boolean(flippedIds[product.id])}
                    hasFailedImage={Boolean(failedImages[product.id])}
                    isMobile={isMobile}
                    formattedPrice={formattedPrice}
                    onSetFlip={handleSetFlip}
                    onImageError={handleImageError}
                  />
                </ScrollStackItem>
              );
            })}
          </ScrollStack>
        )}
      </div>
    </section>
  );
}
