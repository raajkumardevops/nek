import {
  COLLECTION_DETAILS_MAP,
  type CollectionProductAvailability,
} from '@/features/collections/data/collectionDetailsData';

export interface AdminProductRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  collectionSlug: string;
  collectionTitle: string;
  image: string;
  price?: number;
  availability: CollectionProductAvailability;
  featured: boolean;
}

export interface AdminCollectionRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
  image?: string;
  productCount: number;
  active: boolean;
}

export type AdminEnquiryStatus = 'New' | 'In Progress' | 'Responded' | 'Closed';

export interface AdminEnquiryRecord {
  id: string;
  customerName: string;
  email: string;
  contactNumber: string;
  enquiryType:
    | 'Product Enquiry'
    | 'Custom Gift Request'
    | 'Order-Related Question'
    | 'General Question';
  productName?: string;
  subject: string;
  message: string;
  receivedDate: string;
  status: AdminEnquiryStatus;
}

/**
 * Local demo data derived from existing public website data.
 * Changes made in Stage 01 are stored in local component state only and are
 * NOT persisted to Supabase.
 */
export function getInitialAdminProducts(): AdminProductRecord[] {
  const list: AdminProductRecord[] = [];
  for (const collection of Object.values(COLLECTION_DETAILS_MAP)) {
    for (const item of collection.products) {
      list.push({
        id: item.id,
        name: item.name,
        slug: item.slug,
        description: item.description,
        collectionSlug: collection.slug,
        collectionTitle: collection.title,
        image: item.image,
        price: item.price,
        availability: item.availability,
        featured: item.featuredOrder <= 6,
      });
    }
  }
  return list;
}

export function getInitialAdminCollections(): AdminCollectionRecord[] {
  return Object.values(COLLECTION_DETAILS_MAP).map((collection) => ({
    id: collection.slug,
    slug: collection.slug,
    name: collection.title,
    description: collection.description,
    image: collection.bannerImage,
    productCount: collection.products.length,
    active: true,
  }));
}

export const DEMO_ENQUIRIES: AdminEnquiryRecord[] = [
  {
    id: 'enq-demo-01',
    customerName: 'Sample Customer A',
    email: 'sample.a@example.com',
    contactNumber: 'Pending verification',
    enquiryType: 'Product Enquiry',
    productName: 'Lavender Tulips',
    subject: 'Product Enquiry: Lavender Tulips',
    message:
      'Sample demo enquiry: Interested in Lavender Tulips with a cream ribbon.',
    receivedDate: '2026-12-01',
    status: 'New',
  },
  {
    id: 'enq-demo-02',
    customerName: 'Sample Customer B',
    email: 'sample.b@example.com',
    contactNumber: 'Pending verification',
    enquiryType: 'Custom Gift Request',
    subject: 'Custom Gift Request',
    message:
      'Sample demo enquiry: Looking for a custom pastel rose bouquet for a birthday.',
    receivedDate: '2026-11-28',
    status: 'In Progress',
  },
];
