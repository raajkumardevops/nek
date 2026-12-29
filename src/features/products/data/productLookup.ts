import {
  COLLECTION_DETAILS_MAP,
  type CollectionProductItem,
} from '@/features/collections/data/collectionDetailsData';

export interface ProductDetailRecord extends CollectionProductItem {
  collectionSlug: string;
  collectionTitle: string;
  images: string[];
}

export interface CustomisationPreferences {
  flowerColours: string;
  ribbonColour: string;
  personalisedMessage: string;
  specialInstructions: string;
}

export function getProductBySlug(slug: string): ProductDetailRecord | undefined {
  for (const collection of Object.values(COLLECTION_DETAILS_MAP)) {
    const match = collection.products.find((item) => item.slug === slug);
    if (match) {
      return {
        ...match,
        collectionSlug: collection.slug,
        collectionTitle: collection.title,
        images: [match.image],
      };
    }
  }
  return undefined;
}

export function getRelatedProducts(
  collectionSlug: string,
  excludeSlug: string,
  limit = 4
): CollectionProductItem[] {
  const collection = COLLECTION_DETAILS_MAP[collectionSlug];
  if (!collection) {
    return [];
  }

  return collection.products
    .filter((item) => item.slug !== excludeSlug)
    .slice(0, limit);
}
