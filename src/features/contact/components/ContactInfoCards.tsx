import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import { useSiteContent } from '@/hooks/useSiteContent';
import {
  buildWhatsappUrl,
  resolveWhatsappNumber,
} from '@/services/settingsService';

export function ContactInfoCards() {
  const { content: contact, isLoading } = useSiteContent('contact');
  const { settings } = useBusinessSettings();
  const whatsappNumber = resolveWhatsappNumber(
    settings.contact_info.whatsappNumber
  );
  const hasWhatsapp = whatsappNumber.length > 0;
  const instagramUrl =
    settings.social_media.instagramUrl || contact.instagramUrl;

  return (
    <section
      aria-label="Contact channels"
      className="border-t border-border-subtle bg-surface py-12 sm:py-16"
    >
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="grid gap-6 sm:grid-cols-3">
          {/* Instagram */}
          <article className="rounded-2xl border border-border-subtle bg-ivory-cream p-6">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-warm-taupe">
              Instagram
            </p>
            <h2 className="mt-2 font-heading text-2xl font-medium text-charcoal">
              {contact.instagramHandle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Explore our latest handmade bouquets and message us on Instagram.
            </p>
            <div className="mt-4">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-link text-sm"
              >
                Visit Instagram &rarr;
              </a>
            </div>
          </article>

          {/* WhatsApp */}
          <article className="rounded-2xl border border-border-subtle bg-ivory-cream p-6">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-warm-taupe">
              WhatsApp
            </p>
            <h2 className="mt-2 font-heading text-2xl font-medium text-charcoal">
              Direct Enquiry
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {hasWhatsapp
                ? 'Chat with us directly on WhatsApp to discuss your gift.'
                : 'WhatsApp direct link is pending configuration. Please use the enquiry form below.'}
            </p>
            <div className="mt-4">
              {hasWhatsapp ? (
                <a
                  href={buildWhatsappUrl(whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-link text-sm"
                >
                  Chat on WhatsApp &rarr;
                </a>
              ) : (
                <a href="#contact-enquiry-form" className="btn-link text-sm">
                  Use Enquiry Form &rarr;
                </a>
              )}
            </div>
          </article>

          {/* Email */}
          <article className="rounded-2xl border border-border-subtle bg-ivory-cream p-6">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-warm-taupe">
              Enquiry Form
            </p>
            <h2 className="mt-2 font-heading text-2xl font-medium text-charcoal">
              Send a Message
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Share your product or custom gift details using our structured
              enquiry form below.
            </p>
            <div className="mt-4">
              <a href="#contact-enquiry-form" className="btn-link text-sm">
                Go to Form &rarr;
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
