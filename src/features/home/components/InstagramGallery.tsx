import { SectionHeading } from '@/components/ui/SectionHeading';
import { INSTAGRAM_GALLERY } from '@/features/home/data/homeContent';

export function InstagramGallery() {
  return (
    <section className="border-t border-border-subtle bg-surface py-14 sm:py-18 lg:py-22">
      <div className="nek-container">
        <SectionHeading
          eyebrow="@neverendingkeepsake"
          title="A Little More of NEK"
          description="Follow our journey and discover more handmade creations."
        />

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {INSTAGRAM_GALLERY.map((item) => (
            <div
              key={item.id}
              className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-ivory-cream p-3"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-contain"
              />
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <a
            href="https://www.instagram.com/neverendingkeepsake/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            Follow @neverendingkeepsake
          </a>
        </div>
      </div>
    </section>
  );
}
