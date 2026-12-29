import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ALLOWED_NEXT_ORDER_STATUSES,
  fetchAllOrders,
  ORDER_STATUS_LABELS,
  updateOrderStatus,
  type AdminOrderWithMedia,
  type DbOrderStatus,
} from '@/features/admin/services/adminOrdersService';
import { OrderActivityTimeline } from '@/features/admin/components/OrderActivityTimeline';
import { OrderCancelModal } from '@/features/admin/components/OrderCancelModal';
import { OrderNotesSection } from '@/features/admin/components/OrderNotesSection';
import { OrderPaymentSection } from '@/features/admin/components/OrderPaymentSection';
import { OrderWhatsappSection } from '@/features/admin/components/OrderWhatsappSection';
import { formatINR } from '@/features/studio/utils/studioPricing';

const ORDER_STATUS_OPTIONS: DbOrderStatus[] = [
  'confirmed',
  'processing',
  'shipped',
  'delivered',
];

const CANCELLABLE_STATUSES: DbOrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
];

export function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState<AdminOrderWithMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<AdminOrderWithMedia | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllOrders();
      setOrders(data);

      const requestedId = searchParams.get('id');
      if (requestedId) {
        const match = data.find((o) => o.order.id === requestedId);
        if (match) setSelected(match);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load orders.'
      );
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((item) => {
      if (statusFilter !== 'all' && item.order.order_status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.order.order_number.toLowerCase().includes(q) ||
        item.order.customer_name.toLowerCase().includes(q) ||
        item.order.contact_number.toLowerCase().includes(q) ||
        (item.designRef?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [orders, search, statusFilter]);

  const handleStatusChange = async (id: string, nextStatus: DbOrderStatus) => {
    setUpdatingStatus(true);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateOrderStatus(id, nextStatus);
      setOrders((prev) =>
        prev.map((item) =>
          item.order.id === id
            ? { ...item, order: { ...item.order, order_status: updated.order_status } }
            : item
        )
      );
      if (selected?.order.id === id) {
        setSelected((prev) =>
          prev
            ? {
                ...prev,
                order: { ...prev.order, order_status: updated.order_status },
              }
            : null
        );
      }
      setFeedback(
        `Updated order status to "${ORDER_STATUS_LABELS[nextStatus]}".`
      );
      setHistoryRefreshKey((prev) => prev + 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update order status.'
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const closeDetails = () => {
    setSelected(null);
    if (searchParams.has('id')) {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-xl border border-sage-green/40 bg-surface-sage px-4 py-3 text-xs text-charcoal">
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-4">
        <div className="flex flex-1 flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, phone, or enquiry ref..."
            aria-label="Search orders"
            className="min-h-10 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 text-sm sm:w-72"
          />
          <select
            aria-label="Filter by order status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-10 rounded-lg border border-border-subtle bg-ivory-cream px-3 text-sm"
          >
            <option value="all">All Statuses</option>
            {ORDER_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {ORDER_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => void loadOrders()}
          className="text-xs font-medium text-warm-taupe hover:text-charcoal"
        >
          Refresh
        </button>
      </div>

      {/* Order Detail View */}
      {selected && (
        <div className="space-y-6 rounded-xl border border-border-subtle bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs font-semibold text-warm-taupe">
                  {selected.order.order_number}
                </span>
                {selected.designRef && (
                  <span className="font-mono text-xs text-muted">
                    (Enquiry: {selected.designRef})
                  </span>
                )}
                <span className="rounded-full bg-dusty-rose/70 px-2.5 py-0.5 text-xs font-medium text-charcoal">
                  {ORDER_STATUS_LABELS[selected.order.order_status]}
                </span>
              </div>
              <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                {selected.order.customer_name}
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Ordered {new Date(selected.order.created_at).toLocaleString()}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ALLOWED_NEXT_ORDER_STATUSES[selected.order.order_status].length > 0 && (
                <select
                  aria-label="Update order status"
                  disabled={updatingStatus}
                  value={selected.order.order_status}
                  onChange={(e) =>
                    void handleStatusChange(
                      selected.order.id,
                      e.target.value as DbOrderStatus
                    )
                  }
                  className="min-h-9 rounded-lg border border-border-subtle bg-ivory-cream px-3 text-xs font-medium text-charcoal disabled:opacity-50"
                >
                  <option value={selected.order.order_status} disabled>
                    {ORDER_STATUS_LABELS[selected.order.order_status]}
                  </option>
                  {ALLOWED_NEXT_ORDER_STATUSES[selected.order.order_status].map(
                    (s) => (
                      <option key={s} value={s}>
                        {ORDER_STATUS_LABELS[s]}
                      </option>
                    )
                  )}
                </select>
              )}
              {CANCELLABLE_STATUSES.includes(selected.order.order_status) && (
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(true)}
                  className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                >
                  Cancel Order
                </button>
              )}
              <button
                type="button"
                onClick={closeDetails}
                className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-muted hover:text-charcoal"
              >
                Close
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Bouquet PNG */}
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-warm-taupe">
                Bouquet Design Preview
              </p>
              <div className="flex min-h-64 items-center justify-center rounded-xl border border-border-subtle bg-ivory-cream p-4">
                {selected.signedPreviewUrl ? (
                  <img
                    src={selected.signedPreviewUrl}
                    alt={selected.order.order_number}
                    className="max-h-80 w-full object-contain"
                  />
                ) : (
                  <p className="text-xs text-muted">No preview image.</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.signedPreviewUrl && (
                  <a
                    href={selected.signedPreviewUrl}
                    download={`${selected.order.order_number}.png`}
                    className="btn-secondary text-xs"
                  >
                    Download PNG
                  </a>
                )}
                {selected.signedPdfUrl && (
                  <a
                    href={selected.signedPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-xs"
                  >
                    Open Specification PDF
                  </a>
                )}
              </div>
            </div>

            {/* Customer & Pricing */}
            <div className="space-y-4">
              <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs">
                <p className="font-medium uppercase tracking-wider text-warm-taupe">
                  Customer Details
                </p>
                <dl className="mt-3 space-y-2">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Phone:</dt>
                    <dd className="font-medium text-charcoal">
                      {selected.order.contact_number}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Email:</dt>
                    <dd className="font-medium text-charcoal">
                      {selected.order.email || 'Not provided'}
                    </dd>
                  </div>
                </dl>
              </div>

              <OrderNotesSection
                order={selected.order}
                onUpdated={(updated) => {
                  setOrders((prev) =>
                    prev.map((item) =>
                      item.order.id === updated.id
                        ? { ...item, order: { ...item.order, notes: updated.notes } }
                        : item
                    )
                  );
                  setSelected((prev) =>
                    prev && prev.order.id === updated.id
                      ? { ...prev, order: { ...prev.order, notes: updated.notes } }
                      : prev
                  );
                  setHistoryRefreshKey((prev) => prev + 1);
                  setFeedback('Updated internal order notes.');
                }}
              />

              <OrderPaymentSection
                order={selected.order}
                onUpdated={(updated) => {
                  setOrders((prev) =>
                    prev.map((item) =>
                      item.order.id === updated.id
                        ? {
                            ...item,
                            order: {
                              ...item.order,
                              payment_status: updated.payment_status,
                              payment_method: updated.payment_method,
                            },
                          }
                        : item
                    )
                  );
                  setSelected((prev) =>
                    prev && prev.order.id === updated.id
                      ? {
                          ...prev,
                          order: {
                            ...prev.order,
                            payment_status: updated.payment_status,
                            payment_method: updated.payment_method,
                          },
                        }
                      : prev
                  );
                  setHistoryRefreshKey((prev) => prev + 1);
                  setFeedback('Updated payment details.');
                }}
              />

              <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs">
                <p className="font-medium uppercase tracking-wider text-warm-taupe">
                  Order Items ({selected.order.order_items?.length ?? 0})
                </p>
                <ul className="mt-2.5 max-h-48 space-y-1.5 overflow-y-auto">
                  {(selected.order.order_items ?? []).map((item) => (
                    <li
                      key={item.id}
                      className="flex justify-between gap-2 text-charcoal"
                    >
                      <span>
                        {item.product_name} &times;{item.quantity}
                      </span>
                      <span className="text-muted">
                        {formatINR(Number(item.unit_price) * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-between border-t border-border-subtle pt-2.5 text-sm font-semibold text-charcoal">
                  <span>Confirmed Total</span>
                  <span>{formatINR(Number(selected.order.total_amount))}</span>
                </div>
              </div>
            </div>
          </div>

          <OrderWhatsappSection order={selected.order} />

          <OrderActivityTimeline
            orderId={selected.order.id}
            refreshKey={historyRefreshKey}
          />

          {cancelModalOpen && (
            <OrderCancelModal
              order={selected.order}
              onClose={() => setCancelModalOpen(false)}
              onCancelled={(updated) => {
                setOrders((prev) =>
                  prev.map((item) =>
                    item.order.id === updated.id
                      ? { ...item, order: { ...item.order, order_status: updated.order_status } }
                      : item
                  )
                );
                setSelected((prev) =>
                  prev && prev.order.id === updated.id
                    ? { ...prev, order: { ...prev.order, order_status: updated.order_status } }
                    : prev
                );
                setHistoryRefreshKey((prev) => prev + 1);
                setCancelModalOpen(false);
                setFeedback(`Order ${updated.order_number} has been cancelled.`);
              }}
            />
          )}
        </div>
      )}

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface p-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-muted">
            Loading orders...
          </p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            {orders.length === 0
              ? 'No confirmed orders yet.'
              : 'No orders match your search or filter.'}
          </p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs uppercase text-muted">
                <th className="py-2.5 pr-4 font-medium">Order #</th>
                <th className="py-2.5 pr-4 font-medium">Customer</th>
                <th className="py-2.5 pr-4 font-medium">Enquiry Ref</th>
                <th className="py-2.5 pr-4 font-medium">Date</th>
                <th className="py-2.5 pr-4 font-medium">Total</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filtered.map((item) => (
                <tr key={item.order.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-medium text-charcoal">
                    {item.order.order_number}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-charcoal">
                      {item.order.customer_name}
                    </p>
                    <p className="text-xs text-muted">
                      {item.order.contact_number}
                    </p>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-muted">
                    {item.designRef ?? '—'}
                  </td>
                  <td className="py-3 pr-4 text-xs text-muted">
                    {new Date(item.order.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 pr-4 text-xs font-semibold text-charcoal">
                    {formatINR(Number(item.order.total_amount))}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-dusty-rose/70 px-2.5 py-0.5 text-xs font-medium text-charcoal">
                      {ORDER_STATUS_LABELS[item.order.order_status]}
                    </span>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      className="text-xs font-medium text-charcoal underline underline-offset-4"
                    >
                      View Order
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
