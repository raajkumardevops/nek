import { useEffect, useState } from 'react';
import {
  updatePaymentStatus,
  type DbOrder,
  type DbPaymentMethod,
  type DbPaymentStatus,
} from '@/features/admin/services/adminOrdersService';
import { formatINR } from '@/features/studio/utils/studioPricing';

interface OrderPaymentSectionProps {
  order: DbOrder;
  onUpdated: (updatedOrder: DbOrder) => void;
}

const PAYMENT_STATUS_OPTIONS: { value: DbPaymentStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'partially_refunded', label: 'Partially Refunded' },
];

const PAYMENT_METHOD_OPTIONS: { value: DbPaymentMethod; label: string }[] = [
  { value: 'online', label: 'Online' },
  { value: 'cod', label: 'Cash on Delivery' },
];

const PAYMENT_STATUS_BADGE_CLASS: Record<DbPaymentStatus, string> = {
  pending: 'bg-dusty-rose/70 text-charcoal',
  paid: 'bg-surface-sage text-charcoal border border-sage-green/40',
  failed: 'bg-red-100 text-red-800',
  refunded: 'bg-soft-lavender/50 text-charcoal',
  partially_refunded: 'bg-soft-lavender/40 text-charcoal',
};

function getPaymentStatusLabel(status: DbPaymentStatus): string {
  return (
    PAYMENT_STATUS_OPTIONS.find((opt) => opt.value === status)?.label ?? status
  );
}

function getPaymentMethodLabel(method: DbPaymentMethod | null): string {
  if (!method) return 'Not set';
  return (
    PAYMENT_METHOD_OPTIONS.find((opt) => opt.value === method)?.label ?? method
  );
}

export function OrderPaymentSection({
  order,
  onUpdated,
}: OrderPaymentSectionProps) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nextStatus, setNextStatus] = useState<DbPaymentStatus>(
    order.payment_status
  );
  const [nextMethod, setNextMethod] = useState<DbPaymentMethod | ''>(
    order.payment_method ?? ''
  );
  const [note, setNote] = useState('');

  useEffect(() => {
    setNextStatus(order.payment_status);
    setNextMethod(order.payment_method ?? '');
    setNote('');
    setEditing(false);
    setConfirming(false);
    setError(null);
  }, [order.id, order.payment_status, order.payment_method]);

  const currentMethod = order.payment_method ?? '';
  const hasChanges =
    nextStatus !== order.payment_status || nextMethod !== currentMethod;

  const handleCancelEdit = () => {
    setNextStatus(order.payment_status);
    setNextMethod(order.payment_method ?? '');
    setNote('');
    setEditing(false);
    setConfirming(false);
    setError(null);
  };

  const handleConfirmSave = async () => {
    if (!hasChanges || saving) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updatePaymentStatus(
        order.id,
        nextStatus,
        nextMethod === '' ? undefined : nextMethod,
        note.trim() || undefined
      );
      setEditing(false);
      setConfirming(false);
      setNote('');
      onUpdated(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update payment details.'
      );
      setConfirming(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium uppercase tracking-wider text-warm-taupe">
          Payment Information
        </p>
        {!editing && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setEditing(true);
            }}
            className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-charcoal hover:border-warm-taupe"
          >
            Edit Payment
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      <dl className="mt-3 space-y-2">
        <div className="flex justify-between gap-2">
          <dt className="text-muted">Order Number:</dt>
          <dd className="font-mono font-medium text-charcoal">
            {order.order_number}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted">Total Amount:</dt>
          <dd className="font-semibold text-charcoal">
            {formatINR(Number(order.total_amount))}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-muted">Payment Status:</dt>
          <dd>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${PAYMENT_STATUS_BADGE_CLASS[order.payment_status]}`}
            >
              {getPaymentStatusLabel(order.payment_status)}
            </span>
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted">Payment Method:</dt>
          <dd className="font-medium text-charcoal">
            {getPaymentMethodLabel(order.payment_method)}
          </dd>
        </div>
      </dl>

      {editing && !confirming && (
        <div className="mt-4 space-y-3 border-t border-border-subtle pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-muted">
                Payment Status
              </span>
              <select
                aria-label="Payment status"
                value={nextStatus}
                onChange={(e) =>
                  setNextStatus(e.target.value as DbPaymentStatus)
                }
                className="min-h-9 w-full rounded-lg border border-border-subtle bg-surface px-2.5 text-xs text-charcoal"
              >
                {PAYMENT_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-muted">
                Payment Method
              </span>
              <select
                aria-label="Payment method"
                value={nextMethod}
                onChange={(e) =>
                  setNextMethod(e.target.value as DbPaymentMethod | '')
                }
                className="min-h-9 w-full rounded-lg border border-border-subtle bg-surface px-2.5 text-xs text-charcoal"
              >
                {order.payment_method === null && (
                  <option value="">Not set</option>
                )}
                {PAYMENT_METHOD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium text-muted">
              Admin Note (optional)
            </span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Customer completed payment through UPI."
              className="min-h-9 w-full rounded-lg border border-border-subtle bg-surface px-2.5 text-xs text-charcoal"
            />
          </label>

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleCancelEdit}
              className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-muted hover:text-charcoal"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!hasChanges}
              onClick={() => setConfirming(true)}
              className="btn-primary text-xs disabled:cursor-not-allowed disabled:opacity-50"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {editing && confirming && (
        <div
          role="dialog"
          aria-label="Confirm payment update"
          className="mt-4 space-y-3 rounded-lg border border-warm-taupe/40 bg-surface p-3"
        >
          <p className="font-medium text-charcoal">Confirm Payment Update</p>
          <dl className="space-y-1.5 text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Payment Status:</dt>
              <dd className="font-medium text-charcoal">
                {getPaymentStatusLabel(order.payment_status)} &rarr;{' '}
                {getPaymentStatusLabel(nextStatus)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Payment Method:</dt>
              <dd className="font-medium text-charcoal">
                {getPaymentMethodLabel(order.payment_method)} &rarr;{' '}
                {getPaymentMethodLabel(
                  nextMethod === '' ? null : nextMethod
                )}
              </dd>
            </div>
            {note.trim() && (
              <div className="pt-1">
                <dt className="text-muted">Admin Note:</dt>
                <dd className="mt-0.5 text-charcoal">{note.trim()}</dd>
              </div>
            )}
          </dl>

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => setConfirming(false)}
              className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-muted hover:text-charcoal disabled:opacity-50"
            >
              Back
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleConfirmSave()}
              className="btn-primary text-xs disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Confirm Update'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
