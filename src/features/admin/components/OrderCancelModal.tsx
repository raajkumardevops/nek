import { useState } from 'react';
import {
  ORDER_STATUS_LABELS,
  updateOrderStatus,
  type DbOrder,
} from '@/features/admin/services/adminOrdersService';

interface OrderCancelModalProps {
  order: DbOrder;
  onClose: () => void;
  onCancelled: (updatedOrder: DbOrder) => void;
}

export function OrderCancelModal({
  order,
  onClose,
  onCancelled,
}: OrderCancelModalProps) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedReason = reason.trim();
  const canConfirm = trimmedReason.length > 0 && !submitting;

  const handleConfirm = async () => {
    if (!canConfirm) return;
    setSubmitting(true);
    setError(null);
    try {
      const updated = await updateOrderStatus(
        order.id,
        'cancelled',
        trimmedReason
      );
      onCancelled(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to cancel order.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cancel order confirmation"
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4"
    >
      <div className="w-full max-w-md space-y-4 rounded-xl border border-border-subtle bg-surface p-5 shadow-lg">
        <div className="space-y-1">
          <h3 className="font-heading text-xl font-medium text-charcoal">
            Cancel Order
          </h3>
          <p className="text-xs text-muted">
            Order{' '}
            <span className="font-mono font-semibold text-charcoal">
              {order.order_number}
            </span>{' '}
            is currently{' '}
            <span className="font-medium text-charcoal">
              {ORDER_STATUS_LABELS[order.order_status]}
            </span>
            . Confirming will mark this order as{' '}
            <span className="font-semibold text-red-700">Cancelled</span>.
            Payment status will remain unchanged.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
          >
            {error}
          </div>
        )}

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-charcoal">
            Cancellation Reason <span className="text-red-700">*</span>
          </span>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter the reason for cancelling this order..."
            disabled={submitting}
            className="w-full rounded-lg border border-border-subtle bg-ivory-cream p-2.5 text-xs text-charcoal"
          />
        </label>

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-muted hover:text-charcoal disabled:opacity-50"
          >
            Keep Order
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => void handleConfirm()}
            className="rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Cancelling...' : 'Confirm Cancellation'}
          </button>
        </div>
      </div>
    </div>
  );
}
