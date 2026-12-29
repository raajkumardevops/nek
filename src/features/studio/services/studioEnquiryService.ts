import { supabase } from '@/lib/supabase';
import type { StudioLayer } from '@/features/studio/store/useStudioStore';
import { generateStudioSpecificationPdf } from '@/features/studio/utils/studioPdfExport';
import {
  calculateStudioPricing,
  formatINR,
} from '@/features/studio/utils/studioPricing';
import { submitEnquiry } from '@/services/enquiryService';

export const STUDIO_DESIGNS_BUCKET = 'studio-designs';

export interface StudioEnquiryCustomerInput {
  customerName: string;
  contactNumber: string;
  email?: string;
  message?: string;
}

export interface StudioEnquiryResult {
  designRef: string;
  previewImagePath: string | null;
  specPdfPath: string | null;
  estimatedTotal: number;
  pdfBlob: Blob;
}

function dataUrlToPngBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(',');
  if (parts.length !== 2) {
    throw new Error('Invalid image data.');
  }
  const byteString = atob(parts[1]);
  const bytes = new Uint8Array(byteString.length);
  for (let i = 0; i < byteString.length; i++) {
    bytes[i] = byteString.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'image/png' });
}

export async function submitStudioBouquetEnquiry(
  customer: StudioEnquiryCustomerInput,
  layers: StudioLayer[],
  previewDataUrl: string
): Promise<StudioEnquiryResult> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const designRef = `NEK-ST-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const createdAt = new Date().toISOString();
  const pngPath = `enquiries/${designRef}.png`;
  const pdfPath = `enquiries/${designRef}.pdf`;

  const pngBlob = dataUrlToPngBlob(previewDataUrl);
  if (pngBlob.size > 10 * 1024 * 1024) {
    throw new Error('Exported design image exceeds 10 MB.');
  }

  const pricing = calculateStudioPricing(layers);

  const pdfBlob = generateStudioSpecificationPdf({
    designRef,
    createdAt,
    customerName: customer.customerName,
    contactNumber: customer.contactNumber,
    email: customer.email,
    previewDataUrl,
    layers,
    pricing,
  });

  // 1. Upload PNG
  const { error: pngError } = await supabase.storage
    .from(STUDIO_DESIGNS_BUCKET)
    .upload(pngPath, pngBlob, {
      contentType: 'image/png',
      upsert: false,
    });

  if (pngError) {
    throw new Error(`Failed to upload design preview: ${pngError.message}`);
  }

  // 2. Upload PDF
  const { error: pdfError } = await supabase.storage
    .from(STUDIO_DESIGNS_BUCKET)
    .upload(pdfPath, pdfBlob, {
      contentType: 'application/pdf',
      upsert: false,
    });

  if (pdfError) {
    throw new Error(`Failed to upload specification PDF: ${pdfError.message}`);
  }

  const structuredDesign = {
    designRef,
    previewImagePath: pngPath,
    specPdfPath: pdfPath,
    createdAt,
    pricing: {
      itemCount: pricing.itemCount,
      flowersSubtotal: pricing.flowersSubtotal,
      wrappersSubtotal: pricing.wrappersSubtotal,
      ribbonsSubtotal: pricing.ribbonsSubtotal,
      accessoriesSubtotal: pricing.accessoriesSubtotal,
      estimatedTotal: pricing.grandTotal,
      currency: 'INR',
    },
    layers: layers.map((l) => ({
      id: l.id,
      assetId: l.assetId,
      name: l.name,
      category: l.category,
      imageUrl: l.imageUrl,
      x: Math.round(l.x),
      y: Math.round(l.y),
      width: Math.round(l.width),
      height: Math.round(l.height),
      rotation: Math.round(l.rotation),
      scaleX: l.scaleX,
      scaleY: l.scaleY,
      flipX: l.flipX,
      flipY: l.flipY,
      opacity: l.opacity,
      zIndex: l.zIndex,
      price: l.price,
      isCard: l.isCard,
      cardMessage: l.cardMessage,
      cardFontSize: l.cardFontSize,
    })),
  };

  const summaryLines = [
    `Custom Studio Bouquet Enquiry (${designRef})`,
    `Items: ${pricing.itemCount} | Estimated Total: ${formatINR(pricing.grandTotal)}`,
    customer.message?.trim() ? `Customer Note: ${customer.message.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  await submitEnquiry({
    enquiry_type: 'custom_gift_request',
    customer_name: customer.customerName,
    email: customer.email,
    contact_number: customer.contactNumber,
    subject: `Custom Studio Bouquet (${designRef})`,
    message: summaryLines,
    customisation_details: {
      design_ref: designRef,
      preview_image_path: pngPath,
      spec_pdf_path: pdfPath,
      estimated_total_inr: String(pricing.grandTotal),
      design_json: JSON.stringify(structuredDesign),
    },
  });

  return {
    designRef,
    previewImagePath: pngPath,
    specPdfPath: pdfPath,
    estimatedTotal: pricing.grandTotal,
    pdfBlob,
  };
}
