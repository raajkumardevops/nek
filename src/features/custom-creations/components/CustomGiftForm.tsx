import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import { submitEnquiry } from '@/services/enquiryService';
import {
  buildWhatsappUrl,
  resolveWhatsappNumber,
} from '@/services/settingsService';

interface CustomGiftFormState {
  customerName: string;
  email: string;
  contactNumber: string;
  giftType: string;
  flowerType: string;
  preferredColours: string;
  budgetRange: string;
  occasion: string;
  deliveryDate: string;
  personalisedMessage: string;
  additionalInstructions: string;
}

const INITIAL_FORM: CustomGiftFormState = {
  customerName: '',
  email: '',
  contactNumber: '',
  giftType: '',
  flowerType: '',
  preferredColours: '',
  budgetRange: '',
  occasion: '',
  deliveryDate: '',
  personalisedMessage: '',
  additionalInstructions: '',
};

type FormErrors = Partial<Record<keyof CustomGiftFormState, string>>;

function buildCustomEnquiryText(data: CustomGiftFormState): string {
  const lines = [
    'Hello NEK! I would like to request a custom creation:',
    `Name: ${data.customerName}`,
    `Contact: ${data.contactNumber}`,
    data.email ? `Email: ${data.email}` : '',
    `Gift Type: ${data.giftType}`,
    data.flowerType ? `Flower Type: ${data.flowerType}` : '',
    data.preferredColours ? `Preferred Colours: ${data.preferredColours}` : '',
    data.budgetRange ? `Budget Range: ${data.budgetRange}` : '',
    data.occasion ? `Occasion: ${data.occasion}` : '',
    data.deliveryDate ? `Required Date: ${data.deliveryDate}` : '',
    data.personalisedMessage ? `Message: ${data.personalisedMessage}` : '',
    data.additionalInstructions
      ? `Instructions: ${data.additionalInstructions}`
      : '',
  ];
  return lines.filter(Boolean).join('\n');
}

export function CustomGiftForm() {
  const [formData, setFormData] = useState<CustomGiftFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] =
    useState<CustomGiftFormState | null>(null);

  const { settings } = useBusinessSettings();
  const whatsappNumber = resolveWhatsappNumber(
    settings.contact_info.whatsappNumber
  );
  const hasWhatsapp = whatsappNumber.length > 0;

  const updateField = (field: keyof CustomGiftFormState, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!formData.customerName.trim()) {
      nextErrors.customerName = 'Please enter your name.';
    }
    if (!formData.contactNumber.trim()) {
      nextErrors.contactNumber = 'Please enter a WhatsApp or contact number.';
    }
    if (!formData.giftType.trim()) {
      nextErrors.giftType = 'Please select or specify a gift type.';
    }
    if (
      formData.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const customDetails: Record<string, string> = {
        gift_type: formData.giftType,
      };
      if (formData.flowerType.trim()) {
        customDetails.flower_type = formData.flowerType.trim();
      }
      if (formData.preferredColours.trim()) {
        customDetails.preferred_colours = formData.preferredColours.trim();
      }
      if (formData.budgetRange.trim()) {
        customDetails.budget_range = formData.budgetRange.trim();
      }
      if (formData.occasion.trim()) {
        customDetails.occasion = formData.occasion.trim();
      }
      if (formData.deliveryDate.trim()) {
        customDetails.delivery_date = formData.deliveryDate.trim();
      }
      if (formData.personalisedMessage.trim()) {
        customDetails.personalised_message =
          formData.personalisedMessage.trim();
      }
      if (formData.additionalInstructions.trim()) {
        customDetails.additional_instructions =
          formData.additionalInstructions.trim();
      }

      await submitEnquiry({
        enquiry_type: 'custom_gift_request',
        customer_name: formData.customerName,
        email: formData.email,
        contact_number: formData.contactNumber,
        subject: `Custom Gift Request: ${formData.giftType}`,
        message: buildCustomEnquiryText(formData),
        customisation_details: customDetails,
      });
      setSubmittedData(formData);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your custom request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
    setSubmitError(null);
    setSubmittedData(null);
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/60 focus:border-warm-taupe focus:outline-none';

  return (
    <section
      id="custom-gift-form"
      className="border-t border-border-subtle bg-ivory-cream py-14 sm:py-18 lg:py-22"
    >
      <div className="nek-container">
        <SectionHeading
          eyebrow="Custom Enquiry"
          title="Custom Gift Enquiry Form"
          description="Share your preferences below and we will help bring your keepsake to life."
        />

        <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 lg:p-10">
          {submittedData ? (
            <div className="space-y-5">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-sage-green">
                Request Saved
              </p>
              <h3 className="font-heading text-3xl font-medium text-charcoal">
                Thank You, {submittedData.customerName}
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Your custom gift request has been saved. You can also continue
                via {hasWhatsapp ? 'WhatsApp' : 'our Contact page'} to share
                your request directly with NEK.
              </p>

              <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-sm text-charcoal">
                <pre className="whitespace-pre-wrap font-body text-xs leading-relaxed">
                  {buildCustomEnquiryText(submittedData)}
                </pre>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {hasWhatsapp ? (
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() =>
                      window.location.assign(
                        buildWhatsappUrl(
                          whatsappNumber,
                          buildCustomEnquiryText(submittedData)
                        )
                      )
                    }
                  >
                    Continue to WhatsApp
                  </Button>
                ) : (
                  <Link
                    to="/contact"
                    state={{
                      enquiryMessage: buildCustomEnquiryText(submittedData),
                    }}
                    className="btn-primary"
                  >
                    Proceed to Contact Page
                  </Link>
                )}
                <Button variant="secondary" onClick={handleReset}>
                  Submit Another Request
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cc-name"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Customer Name <span className="text-warm-taupe">*</span>
                  </label>
                  <input
                    id="cc-name"
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => updateField('customerName', e.target.value)}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cc-email"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Email Address
                  </label>
                  <input
                    id="cc-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-700">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cc-contact"
                    className="block text-xs font-medium text-charcoal"
                  >
                    WhatsApp / Contact Number{' '}
                    <span className="text-warm-taupe">*</span>
                  </label>
                  <input
                    id="cc-contact"
                    type="tel"
                    required
                    value={formData.contactNumber}
                    onChange={(e) =>
                      updateField('contactNumber', e.target.value)
                    }
                    placeholder="Your phone or WhatsApp number"
                    className={inputClass}
                  />
                  {errors.contactNumber && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.contactNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cc-gift-type"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Gift Type <span className="text-warm-taupe">*</span>
                  </label>
                  <select
                    id="cc-gift-type"
                    required
                    value={formData.giftType}
                    onChange={(e) => updateField('giftType', e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select a gift type</option>
                    <option value="Floral Bouquet">Floral Bouquet</option>
                    <option value="Floral Arrangement">
                      Floral Arrangement
                    </option>
                    <option value="Charm">Charm</option>
                    <option value="Keychain">Keychain</option>
                    <option value="Custom Gift Set">Custom Gift Set</option>
                  </select>
                  {errors.giftType && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.giftType}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cc-flower-type"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Preferred Flower Type
                  </label>
                  <input
                    id="cc-flower-type"
                    type="text"
                    value={formData.flowerType}
                    onChange={(e) => updateField('flowerType', e.target.value)}
                    placeholder="e.g. Tulips, Lilies, Roses"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="cc-colours"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Preferred Colours
                  </label>
                  <input
                    id="cc-colours"
                    type="text"
                    value={formData.preferredColours}
                    onChange={(e) =>
                      updateField('preferredColours', e.target.value)
                    }
                    placeholder="e.g. Ivory, dusty rose, lavender"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="cc-budget"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Budget Range
                  </label>
                  <input
                    id="cc-budget"
                    type="text"
                    value={formData.budgetRange}
                    onChange={(e) => updateField('budgetRange', e.target.value)}
                    placeholder="Optional budget range"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="cc-occasion"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Occasion
                  </label>
                  <input
                    id="cc-occasion"
                    type="text"
                    value={formData.occasion}
                    onChange={(e) => updateField('occasion', e.target.value)}
                    placeholder="e.g. Birthday, Anniversary"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="cc-date"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Required Delivery Date
                  </label>
                  <input
                    id="cc-date"
                    type="date"
                    value={formData.deliveryDate}
                    onChange={(e) => updateField('deliveryDate', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="cc-message"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Personalised Message
                  </label>
                  <input
                    id="cc-message"
                    type="text"
                    value={formData.personalisedMessage}
                    onChange={(e) =>
                      updateField('personalisedMessage', e.target.value)
                    }
                    placeholder="Optional note to include with your gift"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="cc-instructions"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Additional Instructions
                  </label>
                  <textarea
                    id="cc-instructions"
                    rows={3}
                    value={formData.additionalInstructions}
                    onChange={(e) =>
                      updateField('additionalInstructions', e.target.value)
                    }
                    placeholder="Any wrapping, sizing, or special requests"
                    className={inputClass}
                  />
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
                >
                  {submitError}
                </div>
              )}

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={submitting}
                  className="w-full sm:w-auto"
                >
                  {submitting ? 'Submitting...' : 'Submit Custom Request'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
