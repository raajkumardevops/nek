import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/shared/BrandMark';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import { useSiteContent } from '@/hooks/useSiteContent';

const quickLinks = [
  { to: '/collections', label: 'Collections' },
  { to: '/custom-creations', label: 'Custom Creations' },
  { to: '/our-story', label: 'Our Story' },
  { to: '/contact', label: 'Contact' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { content: footer, isLoading: footerLoading } = useSiteContent('footer');
  const { content: contact, isLoading: contactLoading } = useSiteContent('contact');
  const { settings } = useBusinessSettings();
  const isLoading = footerLoading || contactLoading;

  const instagramUrl =
    settings.social_media.instagramUrl || contact.instagramUrl;

  return (
    <footer className="border-t border-border-subtle bg-surface text-charcoal">
      <div className="nek-container py-12 sm:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {/* Brand Column */}
          <div className={`space-y-3 ${isLoading ? 'invisible' : ''}`}>
            <Link
              to="/"
              className="inline-flex items-center focus-visible:rounded-md"
              aria-label="NEK – Never Ending Keepsake Home"
            >
              <BrandMark />
            </Link>
            <p className="font-heading text-lg font-medium text-charcoal">
              {footer.tagline}
            </p>
            <p className="text-sm leading-relaxed text-muted">
              {footer.description}
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h2 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-warm-taupe">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-muted transition-colors hover:text-charcoal"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect Column */}
          <div>
            <h2 className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-warm-taupe">
              Connect
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-charcoal"
                >
                  Instagram: {contact.instagramHandle}
                </a>
              </li>
              {settings.social_media.facebookUrl && (
                <li>
                  <a
                    href={settings.social_media.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-charcoal"
                  >
                    Facebook
                  </a>
                </li>
              )}
              {settings.social_media.pinterestUrl && (
                <li>
                  <a
                    href={settings.social_media.pinterestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-charcoal"
                  >
                    Pinterest
                  </a>
                </li>
              )}
              {settings.contact_info.publicEmail && (
                <li>Email: {settings.contact_info.publicEmail}</li>
              )}
              {settings.contact_info.phoneNumber && (
                <li>Phone: {settings.contact_info.phoneNumber}</li>
              )}
              {settings.contact_info.businessAddress && (
                <li>{settings.contact_info.businessAddress}</li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border-subtle pt-6 text-xs text-muted sm:flex sm:items-center sm:justify-between">
          <p>&copy; {currentYear} NEK – Never Ending Keepsake. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">{footer.copyrightNote}</p>
        </div>
      </div>
    </footer>
  );
}
