import { supabase } from '@/lib/supabase';

export type DbEnquiryType =
  | 'product_enquiry'
  | 'custom_gift_request'
  | 'order_question'
  | 'general_question'
  | 'other';

export type DbEnquiryStatus = 'new' | 'in_progress' | 'responded' | 'closed';

export interface DbEnquiry {
  id: string;
  user_id: string | null;
  product_id: string | null;
  enquiry_type: DbEnquiryType;
  customer_name: string;
  email: string | null;
  contact_number: string;
  subject: string;
  message: string;
  customisation_details: Record<string, string>;
  status: DbEnquiryStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateEnquiryInput {
  enquiry_type: DbEnquiryType;
  customer_name: string;
  email?: string | null;
  contact_number: string;
  subject: string;
  message: string;
  customisation_details?: Record<string, string>;
}

export interface DashboardStats {
  totalProducts: number;
  totalCollections: number;
  totalEnquiries: number;
  pendingEnquiries: number;
  inProgressEnquiries: number;
  orderProgressCount: number;
  customBouquetsCount: number;
  recentEnquiries: DbEnquiry[];
}

function getClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

export function formatEnquiryTypeLabel(type: DbEnquiryType): string {
  switch (type) {
    case 'product_enquiry':
      return 'Product Enquiry';
    case 'custom_gift_request':
      return 'Custom Gift Request';
    case 'order_question':
      return 'Order-Related Question';
    case 'general_question':
      return 'General Question';
    case 'other':
      return 'Other';
  }
}

export function formatEnquiryStatusLabel(status: DbEnquiryStatus): string {
  switch (status) {
    case 'new':
      return 'New';
    case 'in_progress':
      return 'In Progress';
    case 'responded':
      return 'Responded';
    case 'closed':
      return 'Closed';
  }
}

/**
 * Inserts a public or authenticated enquiry into `public.enquiries`.
 * Does NOT call `.select()` because `anon` only has INSERT permission.
 */
export async function submitEnquiry(input: CreateEnquiryInput): Promise<void> {
  const client = getClient();
  const { error } = await client.from('enquiries').insert({
    enquiry_type: input.enquiry_type,
    customer_name: input.customer_name.trim(),
    email: input.email?.trim() || null,
    contact_number: input.contact_number.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    customisation_details: input.customisation_details ?? {},
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchAllEnquiries(): Promise<DbEnquiry[]> {
  const client = getClient();
  const { data, error } = await client
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as DbEnquiry[];
}

export async function updateEnquiryStatus(
  id: string,
  status: DbEnquiryStatus
): Promise<DbEnquiry> {
  const client = getClient();
  const { data, error } = await client
    .from('enquiries')
    .update({ status })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as DbEnquiry;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const client = getClient();

  const [productsRes, categoriesRes, enquiriesRes, ordersRes] = await Promise.all([
    client.from('products').select('id', { count: 'exact', head: true }),
    client.from('categories').select('id', { count: 'exact', head: true }),
    client
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false }),
    client
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .in('order_status', ['pending', 'confirmed', 'processing', 'shipped']),
  ]);

  if (productsRes.error) throw new Error(productsRes.error.message);
  if (categoriesRes.error) throw new Error(categoriesRes.error.message);
  if (enquiriesRes.error) throw new Error(enquiriesRes.error.message);
  if (ordersRes.error) throw new Error(ordersRes.error.message);

  const allEnquiries = (enquiriesRes.data ?? []) as DbEnquiry[];

  return {
    totalProducts: productsRes.count ?? 0,
    totalCollections: categoriesRes.count ?? 0,
    totalEnquiries: allEnquiries.length,
    pendingEnquiries: allEnquiries.filter((e) => e.status === 'new').length,
    inProgressEnquiries: allEnquiries.filter((e) => e.status === 'in_progress')
      .length,
    orderProgressCount: ordersRes.count ?? 0,
    customBouquetsCount: allEnquiries.filter(
      (e) => e.enquiry_type === 'custom_gift_request'
    ).length,
    recentEnquiries: allEnquiries.slice(0, 5),
  };
}
