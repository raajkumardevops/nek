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

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-ivory-cream/95 backdrop-blur-xs">
      <div className="nek-container flex h-18 items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center focus-visible:rounded-md"
          aria-label="NEK – Never Ending Keepsake Home"
        >
          <BrandMark />
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:gap-8 md:flex"
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-warm-taupe ${
                  isActive
                    ? 'text-charcoal underline decoration-warm-taupe underline-offset-8'
                    : 'text-muted'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Right CTA */}
        <div className="hidden md:flex items-center gap-3">
          <ButtonLink to="/contact" variant="primary" className="text-sm">
            Contact NEK
          </ButtonLink>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="public-mobile-nav"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border-subtle px-3 text-sm font-medium text-charcoal md:hidden"
        >
          {mobileMenuOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileMenuOpen && (
        <nav
          id="public-mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border-subtle bg-ivory-cream px-4 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center rounded-lg px-3 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-dusty-rose/60 text-charcoal'
                        : 'text-muted hover:bg-surface'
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
              to="/contact"
              variant="primary"
              className="w-full"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact NEK
            </ButtonLink>
          </div>
        </nav>
      )}
    </header>
  );
}
