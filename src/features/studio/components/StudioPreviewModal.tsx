import { useMemo, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import {
  submitStudioBouquetEnquiry,
  type StudioEnquiryResult,
} from '@/features/studio/services/studioEnquiryService';
import { useStudioStore } from '@/features/studio/store/useStudioStore';
import { downloadDataUrl } from '@/features/studio/utils/studioExport';
import { downloadBlob } from '@/features/studio/utils/studioPdfExport';
import {
  calculateStudioPricing,
  formatINR,
} from '@/features/studio/utils/studioPricing';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import {
  buildWhatsappUrl,
  resolveWhatsappNumber,
} from '@/services/settingsService';

interface StudioPreviewModalProps {
  previewDataUrl: string | null;
  onClose: () => void;
}

export function StudioPreviewModal({
  previewDataUrl,
  onClose,
}: StudioPreviewModalProps) {
  const layers = useStudioStore((s) => s.layers);
  const pricing = useMemo(() => calculateStudioPricing(layers), [layers]);
  const { settings } = useBusinessSettings();
  const whatsappNumber = resolveWhatsappNumber(
    settings.contact_info.whatsappNumber
  );
  const hasWhatsapp = whatsappNumber.length > 0;

  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<StudioEnquiryResult | null>(null);

  if (!previewDataUrl) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = customerName.trim();
    const trimmedPhone = contactNumber.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }
    if (!trimmedPhone || trimmedPhone.replace(/\D/g, '').length < 7) {
      setFormError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    setFormError(null);

    try {
      const saved = await submitStudioBouquetEnquiry(
        {
          customerName: trimmedName,
          contactNumber: trimmedPhone,
          email: trimmedEmail || undefined,
          message: message.trim() || undefined,
        },
        layers,
        previewDataUrl
      );
      setResult(saved);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your custom enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = result
    ? `Hello NEK! I have submitted a custom bouquet enquiry.\nReference: ${result.designRef}\nName: ${customerName.trim()}\nEstimated Total: ${formatINR(result.estimatedTotal)}\nI have downloaded my bouquet preview PNG and specification PDF to attach here.`
    : '';

  const inputClass =
    'mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-xs text-charcoal focus:border-warm-taupe focus:outline-none';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bouquet Design Preview"
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border-subtle bg-ivory-cream p-5 sm:p-8 shadow-(--shadow-soft)">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-warm-taupe">
              Design Preview
            </p>
            <h2 className="font-heading text-2xl font-medium text-charcoal sm:text-3xl">
              Your Custom Bouquet
            </h2>
          </div>
          <Button variant="secondary" onClick={onClose} className="text-xs">
            Back to Editor
          </Button>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 md:items-start">
          {/* Preview Image */}
          <div className="flex items-center justify-center rounded-2xl border border-border-subtle bg-surface p-4">
            <img
              src={previewDataUrl}
              alt="Custom bouquet preview"
              className="max-h-96 w-full object-contain"
            />
          </div>

          {/* Design Summary & Enquiry */}
          <div className="space-y-4">
            <div className="rounded-xl border border-border-subtle bg-surface p-4 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-medium uppercase tracking-wider text-warm-taupe">
                  Price Summary
                </p>
                <span className="text-muted">
                  {pricing.itemCount}{' '}
                  {pricing.itemCount === 1 ? 'item' : 'items'}
                </span>
              </div>

              <dl className="mt-3 space-y-1.5 text-muted">
                <div className="flex justify-between">
                  <dt>Flowers</dt>
                  <dd className="text-charcoal">
                    {formatINR(pricing.flowersSubtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Wrapping</dt>
                  <dd className="text-charcoal">
                    {formatINR(pricing.wrappersSubtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Ribbons</dt>
                  <dd className="text-charcoal">
                    {formatINR(pricing.ribbonsSubtotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt>Accessories</dt>
                  <dd className="text-charcoal">
                    {formatINR(pricing.accessoriesSubtotal)}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-3 text-sm">
                <span className="font-medium text-charcoal">
                  Estimated Total
                </span>
                <span className="font-semibold text-charcoal">
                  {formatINR(pricing.grandTotal)}
                </span>
              </div>
            </div>

            {result ? (
              <div className="space-y-3 rounded-xl border border-sage-green/40 bg-surface-sage p-4 text-xs">
                <p className="font-medium uppercase tracking-wider text-sage-green">
                  Enquiry Saved
                </p>
                <p className="font-heading text-xl font-medium text-charcoal">
                  Reference: {result.designRef}
                </p>
                <p className="text-muted">
                  Your custom bouquet design and specification PDF have been
                  saved. Download your files below to attach them on WhatsApp.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      downloadDataUrl(previewDataUrl, `${result.designRef}.png`)
                    }
                    className="text-xs"
                  >
                    Download PNG
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      downloadBlob(result.pdfBlob, `${result.designRef}.pdf`)
                    }
                    className="text-xs"
                  >
                    Download PDF
                  </Button>
                </div>
                {hasWhatsapp ? (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() =>
                      window.location.assign(
                        buildWhatsappUrl(whatsappNumber, whatsappText)
                      )
                    }
                    className="w-full text-xs"
                  >
                    Continue to WhatsApp
                  </Button>
                ) : (
                  <p className="text-[11px] text-muted">
                    WhatsApp number is not configured yet; our team will review
                    your saved enquiry in the Admin Dashboard.
                  </p>
                )}
              </div>
            ) : showEnquiryForm ? (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-3 rounded-xl border border-border-subtle bg-surface p-4"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-warm-taupe">
                  Custom Bouquet Enquiry
                </p>

                {formError && (
                  <p className="text-xs text-red-700">{formError}</p>
                )}

                <div>
                  <label className="block text-[11px] font-medium text-charcoal">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-charcoal">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="Your phone number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-charcoal">
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-charcoal">
                    Message (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Occasion or delivery notes"
                    className={inputClass}
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={submitting}
                    className="flex-1 text-xs"
                  >
                    {submitting ? 'Submitting...' : 'Submit Enquiry'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={submitting}
                    onClick={() => setShowEnquiryForm(false)}
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-2.5">
                <Button
                  variant="primary"
                  onClick={() => setShowEnquiryForm(true)}
                  className="w-full text-sm"
                >
                  Custom Enquiry
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => downloadDataUrl(previewDataUrl)}
                  className="w-full text-sm"
                >
                  Download PNG (1200 &times; 1500)
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
