import { supabase } from '@/lib/supabase';
import {
  getSignedDesignPreviewUrl,
  type ParsedStudioDesign,
} from '@/features/admin/services/adminStudioEnquiriesService';

export type DbOrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type DbPaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

export type DbPaymentMethod = 'online' | 'cod';

export const ORDER_STATUS_LABELS: Record<DbOrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Preparing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ALLOWED_NEXT_ORDER_STATUSES: Record<DbOrderStatus, DbOrderStatus[]> = {
  pending: ['confirmed'],
  confirmed: ['processing'],
  processing: ['shipped'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export interface DbOrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_slug: string;
  unit_price: number;
  quantity: number;
  customisation_snapshot: Record<string, unknown>;
}

export interface DbOrder {
  id: string;
  order_number: string;
  enquiry_id: string | null;
  customer_name: string;
  email: string | null;
  contact_number: string;
  order_status: DbOrderStatus;
  payment_status: DbPaymentStatus;
  payment_method: DbPaymentMethod | null;
  subtotal: number;
  total_amount: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  order_items?: DbOrderItem[];
  enquiries?: {
    id: string;
    customisation_details: Record<string, string>;
  } | null;
}

export interface AdminOrderWithMedia {
  order: DbOrder;
  designRef: string | null;
  signedPreviewUrl: string | null;
  signedPdfUrl: string | null;
  design: ParsedStudioDesign | null;
}

export interface CreateOrderResult {
  order_id: string;
  order_number: string;
}

export type DbOrderHistoryEventType =
  | 'order_status'
  | 'payment_status'
  | 'payment_method'
  | 'note';

export interface DbOrderHistoryEvent {
  id: string;
  order_id: string;
  event_type: DbOrderHistoryEventType;
  previous_value: string | null;
  new_value: string | null;
  note: string | null;
  changed_by: string | null;
  created_at: string;
}

function getClient() {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  return supabase;
}

export async function createOrderFromEnquiry(
  enquiryId: string,
  confirmedTotal?: number,
  notes?: string
): Promise<CreateOrderResult> {
  const client = getClient();
  const { data, error } = await client.rpc('create_order_from_enquiry', {
    p_enquiry_id: enquiryId,
    p_confirmed_total: confirmedTotal ?? null,
    p_notes: notes?.trim() || null,
  });

  if (error) {
    throw new Error(error.message);
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.order_id) {
    throw new Error('Order creation did not return an order ID.');
  }

  return row as CreateOrderResult;
}

export async function fetchOrderByEnquiryId(
  enquiryId: string
): Promise<{ id: string; order_number: string } | null> {
  const client = getClient();
  const { data, error } = await client
    .from('orders')
    .select('id, order_number')
    .eq('enquiry_id', enquiryId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as { id: string; order_number: string } | null) ?? null;
}

async function hydrateOrderMedia(order: DbOrder): Promise<AdminOrderWithMedia> {
  const details = order.enquiries?.customisation_details ?? {};
  const firstSnapshot = order.order_items?.[0]?.customisation_snapshot ?? {};

  const designRef =
    details.design_ref ??
    (typeof firstSnapshot.design_ref === 'string'
      ? firstSnapshot.design_ref
      : null);

  const previewPath =
    details.preview_image_path ??
    (typeof firstSnapshot.preview_image_path === 'string'
      ? firstSnapshot.preview_image_path
      : null);

  const pdfPath =
    details.spec_pdf_path ??
    (typeof firstSnapshot.spec_pdf_path === 'string'
      ? firstSnapshot.spec_pdf_path
      : null);

  let design: ParsedStudioDesign | null = null;
  if (details.design_json) {
    try {
      design = JSON.parse(details.design_json) as ParsedStudioDesign;
    } catch {
      design = null;
    }
  }

  const [signedPreviewUrl, signedPdfUrl] = await Promise.all([
    previewPath ? getSignedDesignPreviewUrl(previewPath) : null,
    pdfPath ? getSignedDesignPreviewUrl(pdfPath) : null,
  ]);

  return {
    order,
    designRef,
    signedPreviewUrl,
    signedPdfUrl,
    design,
  };
}

export async function fetchAllOrders(): Promise<AdminOrderWithMedia[]> {
  const client = getClient();
  const { data, error } = await client
    .from('orders')
    .select(
      '*, order_items(*), enquiries(id, customisation_details)'
    )
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);

  const rows = (data ?? []) as DbOrder[];
  return Promise.all(rows.map(hydrateOrderMedia));
}

export async function fetchOrderById(
  id: string
): Promise<AdminOrderWithMedia | null> {
  const client = getClient();
  const { data, error } = await client
    .from('orders')
    .select(
      '*, order_items(*), enquiries(id, customisation_details)'
    )
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;
  return hydrateOrderMedia(data as DbOrder);
}

export async function updateOrderStatus(
  id: string,
  orderStatus: DbOrderStatus,
  note?: string
): Promise<DbOrder> {
  const client = getClient();
  const { data, error } = await client.rpc('update_order_status_with_history', {
    p_order_id: id,
    p_order_status: orderStatus,
    p_note: note?.trim() || null,
  });

  if (error) throw new Error(error.message);
  return data as DbOrder;
}

export async function updatePaymentStatus(
  id: string,
  paymentStatus: DbPaymentStatus,
  paymentMethod?: 'online' | 'cod',
  note?: string
): Promise<DbOrder> {
  const client = getClient();
  const { data, error } = await client.rpc('update_payment_status_with_history', {
    p_order_id: id,
    p_payment_status: paymentStatus,
    p_payment_method: paymentMethod ?? null,
    p_note: note?.trim() || null,
  });

  if (error) throw new Error(error.message);
  return data as DbOrder;
}

export async function updateOrderNotes(
  id: string,
  notes: string
): Promise<DbOrder> {
  const client = getClient();
  const { data, error } = await client.rpc('update_order_notes_with_history', {
    p_order_id: id,
    p_notes: notes,
  });

  if (error) throw new Error(error.message);
  return data as DbOrder;
}

export async function fetchOrderHistory(
  orderId: string
): Promise<DbOrderHistoryEvent[]> {
  const client = getClient();
  const { data, error } = await client
    .from('order_status_history')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as DbOrderHistoryEvent[];
}
