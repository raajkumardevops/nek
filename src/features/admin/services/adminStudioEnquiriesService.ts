import { supabase } from '@/lib/supabase';
import { STUDIO_DESIGNS_BUCKET } from '@/features/studio/services/studioEnquiryService';
import type { DbEnquiry, DbEnquiryStatus } from '@/services/enquiryService';

export interface ParsedStudioLayer {
  id: string;
  assetId: string;
  name: string;
  category: string;
  imageUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  flipX: boolean;
  flipY: boolean;
  opacity: number;
  zIndex: number;
  price: number;
  isCard?: boolean;
  cardMessage?: string;
  cardFontSize?: number;
}

export interface ParsedStudioDesign {
  designRef: string;
  previewImagePath: string | null;
  createdAt: string;
  pricing: {
    itemCount: number;
    flowersSubtotal: number;
    wrappersSubtotal: number;
    ribbonsSubtotal: number;
    accessoriesSubtotal: number;
    estimatedTotal: number;
    currency: string;
  };
  layers: ParsedStudioLayer[];
}

export interface AdminStudioEnquiry {
  enquiry: DbEnquiry;
  designRef: string;
  previewImagePath: string | null;
  signedPreviewUrl: string | null;
  specPdfPath: string | null;
  signedPdfUrl: string | null;
  design: ParsedStudioDesign | null;
}

export const STUDIO_STATUS_LABELS: Record<DbEnquiryStatus, string> = {
  new: 'Pending',
  in_progress: 'Contacted',
  responded: 'Confirmed',
  closed: 'Completed',
};

export async function getSignedDesignPreviewUrl(
  path: string
): Promise<string | null> {
  if (!supabase || !path) return null;
  const { data, error } = await supabase.storage
    .from(STUDIO_DESIGNS_BUCKET)
    .createSignedUrl(path, 3600);

  if (error || !data?.signedUrl) {
    return null;
  }
  return data.signedUrl;
}

export async function fetchCustomBouquetEnquiries(): Promise<
  AdminStudioEnquiry[]
> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { data, error } = await supabase
    .from('enquiries')
    .select('*')
    .eq('enquiry_type', 'custom_gift_request')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as DbEnquiry[];

  const results = await Promise.all(
    rows.map(async (enquiry) => {
      const details = enquiry.customisation_details ?? {};
      const designRef = details.design_ref ?? enquiry.id.slice(0, 8);
      const previewImagePath = details.preview_image_path ?? null;
      const specPdfPath = details.spec_pdf_path ?? null;

      let design: ParsedStudioDesign | null = null;
      if (details.design_json) {
        try {
          design = JSON.parse(details.design_json) as ParsedStudioDesign;
        } catch {
          design = null;
        }
      }

      const [signedPreviewUrl, signedPdfUrl] = await Promise.all([
        previewImagePath ? getSignedDesignPreviewUrl(previewImagePath) : null,
        specPdfPath ? getSignedDesignPreviewUrl(specPdfPath) : null,
      ]);

      return {
        enquiry,
        designRef,
        previewImagePath,
        signedPreviewUrl,
        specPdfPath,
        signedPdfUrl,
        design,
      };
    })
  );

  return results;
}
