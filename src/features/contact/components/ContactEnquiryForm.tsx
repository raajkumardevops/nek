import { useEffect, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { NEK_INSTAGRAM_URL } from '@/features/contact/data/contactContent';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import { submitEnquiry, type DbEnquiryType } from '@/services/enquiryService';
import {
  buildWhatsappUrl,
  resolveWhatsappNumber,
} from '@/services/settingsService';

type EnquiryTypeOption =
  | 'Product Enquiry'
  | 'Custom Gift Request'
  | 'Order-Related Question'
  | 'General Question'
  | 'Other';

interface ContactFormState {
  fullName: string;
  email: string;
  contactNumber: string;
  enquiryType: EnquiryTypeOption;
  productName: string;
  subject: string;
  message: string;
}

interface IncomingEnquiryState {
  productName?: string;
  productSlug?: string;
  enquiryMessage?: string;
}

const INITIAL_FORM: ContactFormState = {
  fullName: '',
  email: '',
  contactNumber: '',
  enquiryType: 'Product Enquiry',
  productName: '',
  subject: '',
  message: '',
};

type FormErrors = Partial<Record<keyof ContactFormState, string>>;

function buildContactSummary(data: ContactFormState): string {
  const lines = [
    `Hello NEK! (${data.enquiryType})`,
    `Name: ${data.fullName}`,
    `Email: ${data.email}`,
    `Contact: ${data.contactNumber}`,
    data.productName ? `Product: ${data.productName}` : '',
    `Subject: ${data.subject}`,
    `Message:\n${data.message}`,
  ];
  return lines.filter(Boolean).join('\n');
}

const ENQUIRY_TYPE_MAP: Record<EnquiryTypeOption, DbEnquiryType> = {
  'Product Enquiry': 'product_enquiry',
  'Custom Gift Request': 'custom_gift_request',
  'Order-Related Question': 'order_question',
  'General Question': 'general_question',
  Other: 'other',
};

export function ContactEnquiryForm() {
  const location = useLocation();
  const incomingState = location.state as IncomingEnquiryState | null;

  const [formData, setFormData] = useState<ContactFormState>(INITIAL_FORM);
  const [prefillSource, setPrefillSource] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<ContactFormState | null>(
    null
  );

  useEffect(() => {
    if (!incomingState) {
      return;
    }

    if (incomingState.productName) {
      setFormData((prev) => ({
        ...prev,
        enquiryType: 'Product Enquiry',
        productName: incomingState.productName ?? '',
        subject: `Product Enquiry: ${incomingState.productName}`,
        message: incomingState.enquiryMessage ?? prev.message,
      }));
      setPrefillSource(`Product Enquiry (${incomingState.productName})`);
    } else if (incomingState.enquiryMessage) {
      setFormData((prev) => ({
        ...prev,
        enquiryType: 'Custom Gift Request',
        subject: 'Custom Gift Request',
        message: incomingState.enquiryMessage ?? prev.message,
      }));
      setPrefillSource('Custom Gift Request');
    }
  }, [incomingState]);

  const { settings } = useBusinessSettings();
  const whatsappNumber = resolveWhatsappNumber(
    settings.contact_info.whatsappNumber
  );
  const hasWhatsapp = whatsappNumber.length > 0;

  const updateField = <K extends keyof ContactFormState>(
    field: K,
    value: ContactFormState[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!formData.fullName.trim()) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!formData.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.contactNumber.trim()) {
      nextErrors.contactNumber = 'Please enter a WhatsApp or contact number.';
    }
    if (!formData.subject.trim()) {
      nextErrors.subject = 'Please enter a subject.';
    }
    if (!formData.message.trim()) {
      nextErrors.message = 'Please enter your message.';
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
      await submitEnquiry({
        enquiry_type: ENQUIRY_TYPE_MAP[formData.enquiryType],
        customer_name: formData.fullName,
        email: formData.email,
        contact_number: formData.contactNumber,
        subject: formData.subject,
        message: formData.message,
        customisation_details: formData.productName.trim()
          ? { product_name: formData.productName.trim() }
          : {},
      });
      setSubmittedData(formData);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setPrefillSource(null);
    setErrors({});
    setSubmitError(null);
    setSubmittedData(null);
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/60 focus:border-warm-taupe focus:outline-none';

  return (
    <section
      id="contact-enquiry-form"
      className="border-t border-border-subtle bg-ivory-cream py-14 sm:py-18 lg:py-22"
    >
      <div className="nek-container">
        <SectionHeading
          eyebrow="Enquiry Form"
          title="Send Us a Message"
          description="Share your questions or gift details below."
        />

        <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 lg:p-10">
          {submittedData ? (
            <div className="space-y-5">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-sage-green">
                Enquiry Saved
              </p>
              <h3 className="font-heading text-3xl font-medium text-charcoal">
                Thank You, {submittedData.fullName}
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                Your enquiry has been received and saved. You can also continue
                via {hasWhatsapp ? 'WhatsApp' : 'Instagram DM'} if you would
                like to chat with NEK directly.
              </p>

              <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-sm text-charcoal">
                <pre className="whitespace-pre-wrap font-body text-xs leading-relaxed">
                  {buildContactSummary(submittedData)}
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
                          buildContactSummary(submittedData)
                        )
                      )
                    }
                  >
                    Continue to WhatsApp
                  </Button>
                ) : (
                  <a
                    href={NEK_INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Message on Instagram
                  </a>
                )}
                <Button variant="secondary" onClick={handleReset}>
                  Send Another Enquiry
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {prefillSource && (
                <div className="rounded-xl border border-border-subtle bg-dusty-rose/45 px-4 py-3 text-xs text-charcoal">
                  Prefilled from your <strong>{prefillSource}</strong>. You can
                  review and edit any details below before submitting.
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-full-name"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Full Name <span className="text-warm-taupe">*</span>
                  </label>
                  <input
                    id="contact-full-name"
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Email Address <span className="text-warm-taupe">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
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
                    htmlFor="contact-number"
                    className="block text-xs font-medium text-charcoal"
                  >
                    WhatsApp / Contact Number{' '}
                    <span className="text-warm-taupe">*</span>
                  </label>
                  <input
                    id="contact-number"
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
                    htmlFor="contact-enquiry-type"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Enquiry Type <span className="text-warm-taupe">*</span>
                  </label>
                  <select
                    id="contact-enquiry-type"
                    required
                    value={formData.enquiryType}
                    onChange={(e) =>
                      updateField(
                        'enquiryType',
                        e.target.value as EnquiryTypeOption
                      )
                    }
                    className={inputClass}
                  >
                    <option value="Product Enquiry">Product Enquiry</option>
                    <option value="Custom Gift Request">
                      Custom Gift Request
                    </option>
                    <option value="Order-Related Question">
                      Order-Related Question
                    </option>
                    <option value="General Question">General Question</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-product-name"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Product Name (optional)
                  </label>
                  <input
                    id="contact-product-name"
                    type="text"
                    value={formData.productName}
                    onChange={(e) => updateField('productName', e.target.value)}
                    placeholder="e.g. Lavender Tulips"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Subject <span className="text-warm-taupe">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => updateField('subject', e.target.value)}
                    placeholder="How can we help?"
                    className={inputClass}
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-charcoal"
                  >
                    Message <span className="text-warm-taupe">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={formData.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    placeholder="Share your message or customisation preferences"
                    className={inputClass}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-700">
                      {errors.message}
                    </p>
                  )}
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

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleReset}
                  disabled={submitting}
                >
                  Reset
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
