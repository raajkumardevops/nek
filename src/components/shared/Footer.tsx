import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/shared/BrandMark';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import { useSiteContent } from '@/hooks/useSiteContent';
import { buildWhatsappUrl, resolveWhatsappNumber } from '@/services/settingsService';

const exploreLinks = [
  { to: '/collections', label: 'Collections' },
  { to: '/studio', label: 'Custom Bouquets' },
  { to: '/our-story', label: 'Our Story' },
];

const discoverLinks = [
  { to: '/contact', label: 'FAQs' },
  { to: '/studio', label: 'Enquiries' },
  { to: '/our-story', label: 'Policies' },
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

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 opacity-85">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 opacity-85">
      <path
        d="M20.5 11.8C20.5 16.5 16.7 20.3 12 20.3C10.5 20.3 9.1 19.9 7.9 19.2L3.5 20.5L4.8 16.3C4 15 3.5 13.5 3.5 11.8C3.5 7.1 7.3 3.3 12 3.3C16.7 3.3 20.5 7.1 20.5 11.8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.4 9.1C9.1 8.5 8.8 8.6 8.5 8.6C8.1 8.6 7.8 8.9 7.8 9.4C7.8 10.6 8.8 12.2 10.1 13.4C11.4 14.6 13.1 15.5 14.3 15.5C14.9 15.5 15.3 15.1 15.4 14.6C15.5 14.3 15.3 14 14.8 13.8L13.7 13.3C13.4 13.2 13.1 13.3 12.9 13.5L12.5 14C11.8 13.6 10.9 12.8 10.4 12L10.8 11.6C11 11.4 11 11.1 10.9 10.8L10.4 9.7L9.4 9.1Z"
        fill="currentColor"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 opacity-85">
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 7L12 13L20 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function GiftIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true" className="shrink-0 text-brass">
      <rect x="8" y="20" width="32" height="20" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <rect x="6" y="14" width="36" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M24 14V40" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M24 14C21.5 9 16 7.5 14.5 10C13 12.5 18 14 24 14ZM24 14C26.5 9 32 7.5 33.5 10C35 12.5 30 14 24 14Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="38" cy="24" r="3.5" fill="#263C32" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Deep Botanical editorial footer matching the Luxury Floral Atelier design reference.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();
  const { content: contact } = useSiteContent('contact');
  const { settings } = useBusinessSettings();

  const instagramUrl =
    settings.social_media.instagramUrl || contact.instagramUrl;
  const whatsappNumber = resolveWhatsappNumber(
    settings.contact_info.whatsappNumber
  );
  const whatsappUrl = whatsappNumber ? buildWhatsappUrl(whatsappNumber) : '';

  return (
    <footer className="relative overflow-hidden rounded-t-[2rem] bg-[linear-gradient(180deg,#263C32_0%,#1F3229_100%)] text-ivory-cream lg:rounded-t-[2.75rem]">
      {/* Subtle Corner Botanical Leaf Accents */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-4 -left-4 hidden h-44 w-44 text-sage-green/20 sm:block"
        viewBox="0 0 180 180"
        fill="none"
      >
        <path d="M0 176C26 138 50 108 72 56" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M30 130C12 116 10 94 18 78C34 90 38 112 30 130Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="0.9" />
        <path d="M48 104C70 98 88 106 96 122C74 126 56 118 48 104Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="0.9" />
      </svg>

      <div className="nek-container relative z-10 pb-10 pt-14 sm:pt-16 lg:pb-12 lg:pt-20">
        {/* Top Two-Part Editorial Layout */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Brand Column */}
          <div className="lg:col-span-5 lg:border-r lg:border-ivory-cream/15 lg:pr-10">
            <Link
              to="/"
              className="inline-flex items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              aria-label="NEK – Never Ending Keepsake Home"
            >
              <BrandMark variant="light" subtitleAlwaysVisible />
            </Link>

            <h2 className="mt-8 font-heading text-[2.4rem] font-medium leading-[1.08] tracking-[-0.01em] text-ivory-cream sm:text-[2.85rem] lg:text-[3.15rem]">
              A little beauty,
              <br />
              <span className="font-medium italic text-blush">made to last forever.</span>
            </h2>

            <p className="mt-5 max-w-[38ch] text-sm font-medium leading-[1.7] text-ivory-cream/80 sm:text-[0.9375rem]">
              Thoughtfully handcrafted crochet flowers and keepsakes for
              life&apos;s meaningful moments.
            </p>
          </div>

          {/* Right Column: Navigation Groups + Enquiry CTA Panel */}
          <div className="lg:col-span-7 lg:pl-4">
            {/* Three Navigation Groups */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              {/* Explore */}
              <div>
                <h3 className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-brass">
                  Explore
                </h3>
                <ul className="mt-4 space-y-3 text-sm font-medium">
                  {exploreLinks.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-ivory-cream/85 transition-colors hover:text-ivory-cream"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Connect */}
              <div>
                <h3 className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-brass">
                  Connect
                </h3>
                <ul className="mt-4 space-y-3 text-sm font-medium">
                  {instagramUrl && (
                    <li>
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2.5 text-ivory-cream/85 transition-colors hover:text-ivory-cream"
                      >
                        <InstagramIcon />
                        <span>Instagram</span>
                      </a>
                    </li>
                  )}
                  {whatsappUrl && (
                    <li>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2.5 text-ivory-cream/85 transition-colors hover:text-ivory-cream"
                      >
                        <WhatsAppIcon />
                        <span>WhatsApp</span>
                      </a>
                    </li>
                  )}
                  <li>
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-2.5 text-ivory-cream/85 transition-colors hover:text-ivory-cream"
                    >
                      <MailIcon />
                      <span>Contact</span>
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Discover */}
              <div>
                <h3 className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-brass">
                  Discover
                </h3>
                <ul className="mt-4 space-y-3 text-sm font-medium">
                  {discoverLinks.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-ivory-cream/85 transition-colors hover:text-ivory-cream"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Wide Rounded Enquiry CTA Panel */}
            <div className="mt-10 flex flex-col gap-5 rounded-3xl border border-ivory-cream/15 bg-ivory-cream/[0.04] p-6 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
              <div className="flex items-center gap-5">
                <GiftIcon />
                <span
                  className="hidden h-10 w-px bg-ivory-cream/20 sm:block"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-heading text-2xl font-medium leading-tight text-ivory-cream">
                    Have something special in mind?
                  </p>
                  <p className="mt-1 text-sm font-medium text-ivory-cream/75">
                    Let&apos;s create something personal.
                  </p>
                </div>
              </div>

              <Link
                to="/contact"
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-ivory-cream px-6 text-sm font-semibold text-botanical transition-all duration-200 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass"
              >
                <span>Enquire</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar with Delicate Heart Divider */}
        <div className="mt-12 border-t border-brass/35 pt-7 lg:mt-14">
          <div className="flex flex-col items-center gap-4 text-xs font-medium text-ivory-cream/75 sm:flex-row sm:justify-between">
            <p>&copy; {currentYear} NEK. All rights reserved.</p>

            {/* Subtle Decorative Heart Line Motif */}
            <svg
              aria-hidden="true"
              width="120"
              height="18"
              viewBox="0 0 120 18"
              fill="none"
              className="hidden text-brass/65 sm:block"
            >
              <path
                d="M2 13C24 13 38 11 54 11C59 11 63 8 63 5C63 2.8 61.2 1.8 60 3.6C58.8 1.8 57 2.8 57 5C57 8 61 11 66 11C82 11 96 13 118 13"
                stroke="currentColor"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </svg>

            <p className="uppercase tracking-[0.22em] text-ivory-cream/70">
              Never Ending Keepsake
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
