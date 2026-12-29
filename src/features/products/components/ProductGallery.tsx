import { useEffect, useState } from 'react';

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setSelectedIndex(0);
    setImageError(false);
  }, [images]);

  const activeImage = images[selectedIndex] ?? images[0];

  return (
    <div className="space-y-4">
      <div className="flex aspect-4/5 items-center justify-center rounded-2xl border border-border-subtle bg-surface p-6 sm:p-10">
        {activeImage && !imageError ? (
          <img
            src={activeImage}
            alt={productName}
            onError={() => setImageError(true)}
            className="h-full max-h-[28rem] w-full object-contain"
          />
        ) : (
          <div className="text-center">
            <p className="font-heading text-2xl text-warm-taupe">
              {productName}
            </p>
            <p className="mt-1 text-xs text-muted">
              Product image unavailable
            </p>
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div
          className="grid grid-cols-4 gap-3"
          role="list"
          aria-label="Product thumbnails"
        >
          {images.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => {
                setSelectedIndex(idx);
                setImageError(false);
              }}
              aria-label={`View image ${idx + 1} of ${productName}`}
              aria-current={idx === selectedIndex ? 'true' : undefined}
              className={`flex aspect-square items-center justify-center rounded-xl border bg-surface p-2 transition-colors ${
                idx === selectedIndex
                  ? 'border-charcoal'
                  : 'border-border-subtle hover:border-warm-taupe'
              }`}
            >
              <img
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
