import { useEffect, useMemo, useState } from 'react';
import { type DbOrder } from '@/features/admin/services/adminOrdersService';
import { buildWhatsappUrl } from '@/services/settingsService';

interface OrderWhatsappSectionProps {
  order: DbOrder;
}

type TemplateKey =
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'custom';

const TEMPLATE_OPTIONS: { value: TemplateKey; label: string }[] = [
  { value: 'confirmed', label: 'Order Confirmation' },
  { value: 'processing', label: 'Order Processing' },
  { value: 'shipped', label: 'Order Shipped' },
  { value: 'delivered', label: 'Order Delivered' },
  { value: 'custom', label: 'Custom Message' },
];

function normalizeCustomerPhone(rawPhone: string | null | undefined): string | null {
  const digits = (rawPhone ?? '').replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length >= 11 && digits.length <= 15) {
    return digits;
  }
  return null;
}

function buildTemplateMessage(key: TemplateKey, order: DbOrder): string {
  const name = order.customer_name || 'Customer';
  const orderNumber = order.order_number;
  const amount = Number(order.total_amount).toLocaleString('en-IN');

  switch (key) {
    case 'confirmed':
      return [
        `Hello ${name},`,
        '',
        `Your NEK order ${orderNumber} has been confirmed.`,
        '',
        `Order Amount: ₹${amount}`,
        '',
        'Thank you for choosing NEK!',
      ].join('\n');
    case 'processing':
      return [
        `Hello ${name},`,
        '',
        `Your NEK order ${orderNumber} is now being prepared.`,
        '',
        'Thank you for your patience!',
      ].join('\n');
    case 'shipped':
      return [
        `Hello ${name},`,
        '',
        `Your NEK order ${orderNumber} has been shipped.`,
        '',
        'Thank you for shopping with NEK!',
      ].join('\n');
    case 'delivered':
      return [
        `Hello ${name},`,
        '',
        `Your NEK order ${orderNumber} has been delivered.`,
        '',
        'We hope you love your NEK creation!',
      ].join('\n');
    case 'custom':
      return `Hello ${name},\n\nRegarding your NEK order ${orderNumber}: `;
  }
}

export function OrderWhatsappSection({ order }: OrderWhatsappSectionProps) {
  const [template, setTemplate] = useState<TemplateKey>('confirmed');
  const [message, setMessage] = useState(() =>
    buildTemplateMessage('confirmed', order)
  );

  useEffect(() => {
    setTemplate('confirmed');
    setMessage(buildTemplateMessage('confirmed', order));
  }, [order.id, order.customer_name, order.order_number, order.total_amount]);

  const normalizedPhone = useMemo(
    () => normalizeCustomerPhone(order.contact_number),
    [order.contact_number]
  );

  const trimmedMessage = message.trim();
  const canOpen = Boolean(normalizedPhone && trimmedMessage.length > 0);
  const whatsappUrl = canOpen && normalizedPhone
    ? buildWhatsappUrl(normalizedPhone, trimmedMessage)
    : '#';

  const handleTemplateChange = (nextTemplate: TemplateKey) => {
    setTemplate(nextTemplate);
    setMessage(buildTemplateMessage(nextTemplate, order));
  };

  return (
    <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium uppercase tracking-wider text-warm-taupe">
          Contact Customer on WhatsApp
        </p>
        <span className="font-mono text-[11px] text-muted">
          {order.contact_number || 'No phone number'}
        </span>
      </div>

      {!normalizedPhone && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
        >
          Customer phone number is missing or invalid. Add a valid 10–15 digit
          phone number to open WhatsApp.
        </div>
      )}

      <div className="mt-3 space-y-3">
        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-muted">
            Message Template
          </span>
          <select
            aria-label="WhatsApp message template"
            value={template}
            onChange={(e) =>
              handleTemplateChange(e.target.value as TemplateKey)
            }
            className="min-h-9 w-full rounded-lg border border-border-subtle bg-surface px-2.5 text-xs text-charcoal"
          >
            {TEMPLATE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-medium text-muted">
            Message Preview &amp; Editor
          </span>
          <textarea
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your WhatsApp message..."
            className="w-full rounded-lg border border-border-subtle bg-surface p-2.5 text-xs leading-relaxed text-charcoal"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-muted">
            Opens WhatsApp with the message prefilled. Press Send in WhatsApp.
          </p>
          {canOpen ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-xs"
            >
              Open WhatsApp
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="btn-primary cursor-not-allowed text-xs opacity-50"
            >
              Open WhatsApp
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
