import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import type { ProductCustomisationOption } from '@/services/catalogueService';
import {
  buildWhatsappUrl,
  resolveWhatsappNumber,
} from '@/services/settingsService';

interface ProductEnquiryCTAProps {
  productName: string;
  productSlug: string;
  options: ProductCustomisationOption[];
  values: Record<string, string>;
  onValidationError?: (errors: Record<string, string>) => void;
}

function buildEnquirySummary(
  productName: string,
  productSlug: string,
  options: ProductCustomisationOption[],
  values: Record<string, string>
): string {
  const lines = [
    `Hello NEK! I would like to enquire about: ${productName} (${productSlug}).`,
  ];

  for (const opt of options) {
    const val = (values[opt.id] ?? '').trim();
    if (val) {
      lines.push(`${opt.label}: ${val}`);
    }
  }

  return lines.join('\n');
}

export function ProductEnquiryCTA({
  productName,
  productSlug,
  options,
  values,
  onValidationError,
}: ProductEnquiryCTAProps) {
  const navigate = useNavigate();
  const { settings } = useBusinessSettings();
  const whatsappNumber = resolveWhatsappNumber(
    settings.contact_info.whatsappNumber
  );
  const hasWhatsapp = whatsappNumber.length > 0;

  const validateRequired = (): boolean => {
    const nextErrors: Record<string, string> = {};
    let firstInvalidId: string | null = null;

    for (const opt of options) {
      const raw = values[opt.id] ?? '';
      const trimmed = raw.trim();

      if (opt.required && !trimmed) {
        nextErrors[opt.id] = `${opt.label} is required.`;
        if (!firstInvalidId) firstInvalidId = opt.id;
        continue;
      }

      if (opt.type === 'number' && trimmed && Number.isNaN(Number(trimmed))) {
        nextErrors[opt.id] = `${opt.label} must be a valid number.`;
        if (!firstInvalidId) firstInvalidId = opt.id;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      onValidationError?.(nextErrors);
      if (firstInvalidId) {
        const el = document.getElementById(`custom-opt-${firstInvalidId}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus();
      }
      return false;
    }

    onValidationError?.({});
    return true;
  };

  const enquiryMessage = buildEnquirySummary(
    productName,
    productSlug,
    options,
    values
  );

  const handleContactEnquiry = () => {
    if (!validateRequired()) return;
    navigate('/contact', {
      state: {
        productName,
        productSlug,
        enquiryMessage,
      },
    });
  };

  const handleWhatsappEnquiry = () => {
    if (!validateRequired()) return;
    if (hasWhatsapp) {
      window.location.assign(
        buildWhatsappUrl(whatsappNumber, enquiryMessage)
      );
    } else {
      handleContactEnquiry();
    }
  };

  return (
    <div className="mt-6 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          variant="primary"
          onClick={handleContactEnquiry}
          className="flex-1 text-center"
        >
          Enquire About This Bouquet
        </Button>

        <Button
          type="button"
          variant="secondary"
          onClick={handleWhatsappEnquiry}
          className="flex-1 text-center"
        >
          {hasWhatsapp ? 'WhatsApp Enquiry' : 'WhatsApp / Contact'}
        </Button>
      </div>

      <p className="text-xs text-muted">
        Submitting an enquiry starts a conversation with NEK—no online payment
        or checkout is required.
      </p>
    </div>
  );
}
