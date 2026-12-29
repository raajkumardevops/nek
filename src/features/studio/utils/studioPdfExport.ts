import { jsPDF } from 'jspdf';
import type { StudioCategory } from '@/features/studio/data/studioAssets';
import type { StudioLayer } from '@/features/studio/store/useStudioStore';
import type { StudioPricingBreakdown } from '@/features/studio/utils/studioPricing';

export interface StudioPdfParams {
  designRef: string;
  createdAt: string;
  customerName: string;
  contactNumber: string;
  email?: string;
  previewDataUrl: string;
  layers: StudioLayer[];
  pricing: StudioPricingBreakdown;
}

interface GroupedComponent {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

function groupLayersByAsset(
  layers: StudioLayer[],
  category: StudioCategory
): GroupedComponent[] {
  const map = new Map<string, GroupedComponent>();
  for (const layer of layers) {
    if (layer.category !== category || layer.isCard) continue;
    const existing = map.get(layer.assetId);
    if (existing) {
      existing.quantity += 1;
      existing.totalPrice += layer.price;
    } else {
      map.set(layer.assetId, {
        name: layer.name,
        quantity: 1,
        unitPrice: layer.price,
        totalPrice: layer.price,
      });
    }
  }
  return Array.from(map.values());
}

function formatPdfInr(amount: number): string {
  return `INR ${amount.toLocaleString('en-IN')}`;
}

export function generateStudioSpecificationPdf(params: StudioPdfParams): Blob {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(52, 48, 47);
  doc.text('NEK - Never Ending Keepsake', margin, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(166, 139, 114);
  doc.text('CUSTOM BOUQUET SPECIFICATION', margin, y);

  y += 4;
  doc.setDrawColor(223, 213, 204);
  doc.line(margin, y, pageWidth - margin, y);

  // Reference & Customer Info
  y += 8;
  doc.setFontSize(10);
  doc.setTextColor(52, 48, 47);
  doc.setFont('helvetica', 'bold');
  doc.text(`Reference ID: ${params.designRef}`, margin, y);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Date: ${new Date(params.createdAt).toLocaleDateString('en-IN')}`,
    pageWidth - margin,
    y,
    { align: 'right' }
  );

  y += 6;
  doc.text(`Customer: ${params.customerName}`, margin, y);
  y += 5;
  doc.text(`Phone: ${params.contactNumber}`, margin, y);
  if (params.email?.trim()) {
    y += 5;
    doc.text(`Email: ${params.email.trim()}`, margin, y);
  }

  // Bouquet Preview Image
  y += 8;
  const imgWidth = 76;
  const imgHeight = 95;
  const imgX = (pageWidth - imgWidth) / 2;
  try {
    doc.addImage(params.previewDataUrl, 'PNG', imgX, y, imgWidth, imgHeight);
  } catch {
    doc.text('Preview image unavailable', margin, y + 10);
  }
  y += imgHeight + 8;

  // Component Breakdown
  const categories: StudioCategory[] = [
    'Flowers',
    'Wrappers',
    'Ribbons',
    'Accessories',
  ];

  for (const cat of categories) {
    const items = groupLayersByAsset(params.layers, cat);
    if (items.length === 0) continue;

    if (y > 260) {
      doc.addPage();
      y = 18;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(166, 139, 114);
    doc.text(cat.toUpperCase(), margin, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(52, 48, 47);

    for (const item of items) {
      const label = `${item.name} x${item.quantity}`;
      const wrapped = doc.splitTextToSize(label, contentWidth - 35) as string[];
      doc.text(wrapped, margin, y);
      doc.text(formatPdfInr(item.totalPrice), pageWidth - margin, y, {
        align: 'right',
      });
      y += wrapped.length * 4.5 + 1;
    }
    y += 2;
  }

  // Gift Card Message
  const cardLayers = params.layers.filter(
    (l) => l.isCard && l.cardMessage?.trim()
  );
  if (cardLayers.length > 0) {
    if (y > 255) {
      doc.addPage();
      y = 18;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(166, 139, 114);
    doc.text('GIFT CARD MESSAGE', margin, y);
    y += 5;

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9.5);
    doc.setTextColor(52, 48, 47);
    for (const card of cardLayers) {
      const msgLines = doc.splitTextToSize(
        `"${card.cardMessage!.trim()}"`,
        contentWidth
      ) as string[];
      doc.text(msgLines, margin, y);
      y += msgLines.length * 4.5 + 2;
    }
  }

  // Pricing Summary
  if (y > 245) {
    doc.addPage();
    y = 18;
  }
  y += 2;
  doc.setDrawColor(223, 213, 204);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(95, 88, 86);

  const summaryRows: Array<[string, number]> = [
    ['Flowers Subtotal', params.pricing.flowersSubtotal],
    ['Wrapping Subtotal', params.pricing.wrappersSubtotal],
    ['Ribbons Subtotal', params.pricing.ribbonsSubtotal],
    ['Accessories Subtotal', params.pricing.accessoriesSubtotal],
  ];

  for (const [label, amount] of summaryRows) {
    doc.text(label, margin, y);
    doc.text(formatPdfInr(amount), pageWidth - margin, y, { align: 'right' });
    y += 5;
  }

  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(52, 48, 47);
  doc.text('Estimated Grand Total', margin, y);
  doc.text(formatPdfInr(params.pricing.grandTotal), pageWidth - margin, y, {
    align: 'right',
  });

  return doc.output('blob');
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
