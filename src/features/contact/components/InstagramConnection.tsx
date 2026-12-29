import { useSiteContent } from '@/hooks/useSiteContent';

export function InstagramConnection() {
  const { content: contact, isLoading } = useSiteContent('contact');

  return (
    <section className="border-t border-border-subtle bg-ivory-cream py-14 sm:py-18">
      <div className={`nek-container ${isLoading ? 'invisible' : ''}`}>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-warm-taupe">
            {contact.instagramHandle}
          </p>
          <h2 className="mt-2 font-heading text-3xl font-medium text-charcoal sm:text-4xl">
            Explore Our Latest Creations on Instagram
          </h2>
          <p className="mt-3 text-base text-muted">
            Follow NEK for recent handmade bouquets, seasonal arrangements, and
            custom gifting inspiration.
          </p>
          <div className="mt-7">
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              Follow NEK on Instagram
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
