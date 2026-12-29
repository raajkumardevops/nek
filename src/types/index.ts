/**
 * Core domain types for NEK – Never Ending Keepsake.
 * Prepared for future Supabase PostgreSQL schema alignment.
 */

export type AvailabilityStatus = 'in_stock' | 'made_to_order' | 'unavailable';

export interface Collection {
  id: string;
  slug: string;
  name: string;
  description?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  collectionSlug: string;
  price: number;
  availability: AvailabilityStatus;
  description?: string;
}

export type EnquiryStatus = 'new' | 'in_discussion' | 'quoted' | 'confirmed' | 'closed';

export interface EnquiryReference {
  id: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface AdminAuthState {
  isAuthenticated: boolean;
  isPendingIntegration: boolean;
}
