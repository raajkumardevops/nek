import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BrandMark } from '@/components/shared/BrandMark';
import { ButtonLink } from '@/components/ui/Button';

const navLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/collections', label: 'Collections' },
  { to: '/custom-creations', label: 'Custom Creations' },
  { to: '/our-story', label: 'Our Story' },
  { to: '/contact', label: 'Contact' },
];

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
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Sticky floating capsule navigation bar with fixed dimensions across scroll positions.
 */
export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="pointer-events-none sticky top-0 z-40 w-full pt-4">
      <div className="mx-auto w-[calc(100%-48px)] max-w-[1400px]">
        {/* Fixed Floating Pill Capsule */}
        <div className="pointer-events-auto flex h-[72px] items-center justify-between gap-4 rounded-full border border-border-subtle bg-ivory-cream/95 px-5 shadow-[0_14px_38px_-14px_rgba(48,43,39,0.15)] backdrop-blur-sm sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:h-[78px] lg:px-8">
          {/* Left: NEK Brand Identity */}
          <div className="flex items-center justify-self-start">
            <Link
              to="/"
              className="inline-flex items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              aria-label="NEK – Never Ending Keepsake Home"
            >
              <BrandMark size="lg" showSubtitle />
            </Link>
          </div>

          {/* Center: Mathematically Centered Primary Navigation (Soft Sage Pill States) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center justify-self-center md:flex md:gap-1 lg:gap-1.5 xl:gap-2"
          >
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass lg:px-4 lg:py-2 lg:text-sm ${
                    isActive
                      ? 'bg-sage-green/20 font-semibold text-botanical'
                      : 'font-medium text-charcoal/70 hover:bg-sage-green/12 hover:text-botanical'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Prominent Deep Botanical Pill CTA (Desktop/Tablet) */}
          <div className="hidden items-center justify-self-end md:flex">
            <ButtonLink
              to="/studio"
              variant="primary"
              className="min-h-11 whitespace-nowrap px-6 text-[13px] transition-colors duration-200 hover:bg-botanical-hover lg:min-h-12 lg:px-7 lg:text-sm"
            >
              <span>Let&apos;s Create</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 opacity-95" />
            </ButtonLink>
          </div>

          {/* Right: Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="public-mobile-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-charcoal transition-colors hover:bg-sage-green/15 md:hidden"
          >
            {mobileMenuOpen ? (
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6 6L18 18M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 7H20M4 12H20M4 17H20"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Floating Dropdown Menu */}
        <div
          className={`pointer-events-auto overflow-hidden transition-all duration-300 ease-out md:hidden ${
            mobileMenuOpen
              ? 'mt-2 max-h-[420px] translate-y-0 opacity-100'
              : 'pointer-events-none max-h-0 -translate-y-2 opacity-0'
          }`}
        >
          <nav
            id="public-mobile-nav"
            aria-label="Mobile navigation"
            className="rounded-3xl border border-border-subtle bg-ivory-cream/98 p-4 shadow-[0_18px_40px_-16px_rgba(48,43,39,0.2)] backdrop-blur-sm"
          >
            <ul className="flex flex-col gap-1.5">
              {navLinks.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center rounded-full px-4 text-base transition-colors duration-200 ${
                        isActive
                          ? 'bg-sage-green/20 font-semibold text-botanical'
                          : 'font-medium text-charcoal/75 hover:bg-sage-green/12 hover:text-botanical'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-border-subtle pt-4">
              <ButtonLink
                to="/studio"
                variant="primary"
                className="min-h-12 w-full"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Let&apos;s Create</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 opacity-95" />
              </ButtonLink>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
