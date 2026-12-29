import { useState } from 'react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { INSPIRATION_GALLERY } from '@/features/custom-creations/data/customCreationsContent';

export function InspirationGallery() {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  return (
    <section className="border-t border-border-subtle bg-surface py-14 sm:py-18 lg:py-22">
      <div className="nek-container">
        <SectionHeading
          eyebrow="Inspiration"
          title="Crafted Keepsake Ideas"
          description="Explore a few of our handmade crochet bouquets for colour and style inspiration."
        />

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {INSPIRATION_GALLERY.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border-subtle bg-ivory-cream"
            >
              <div className="flex aspect-4/5 items-center justify-center p-4 sm:p-6">
                {!failedIds[item.id] ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    onError={() =>
                      setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-center font-heading text-lg text-warm-taupe">
                    {item.title}
                  </span>
                )}
              </div>
              <div className="border-t border-border-subtle bg-surface px-4 py-3 text-center">
                <p className="font-heading text-lg font-medium text-charcoal">
                  {item.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
