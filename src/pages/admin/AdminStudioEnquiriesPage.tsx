import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import {
  createOrderFromEnquiry,
  fetchOrderByEnquiryId,
} from '@/features/admin/services/adminOrdersService';
import {
  fetchCustomBouquetEnquiries,
  getSignedDesignPreviewUrl,
  STUDIO_STATUS_LABELS,
  type AdminStudioEnquiry,
  type ParsedStudioLayer,
} from '@/features/admin/services/adminStudioEnquiriesService';
import { formatINR } from '@/features/studio/utils/studioPricing';
import {
  updateEnquiryStatus,
  type DbEnquiryStatus,
} from '@/services/enquiryService';

const STATUS_OPTIONS: DbEnquiryStatus[] = [
  'new',
  'in_progress',
  'responded',
  'closed',
];

const PHYSICAL_CATEGORIES = [
  'Flowers',
  'Wrappers',
  'Ribbons',
  'Accessories',
] as const;

interface GroupedComponentRow {
  assetId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

function groupCategoryLayers(
  layers: ParsedStudioLayer[],
  category: string
): GroupedComponentRow[] {
  const map = new Map<string, GroupedComponentRow>();
  for (const layer of layers) {
    if (layer.category !== category || layer.isCard) continue;
    const existing = map.get(layer.assetId);
    if (existing) {
      existing.quantity += 1;
      existing.subtotal += layer.price;
    } else {
      map.set(layer.assetId, {
        assetId: layer.assetId,
        name: layer.name,
        quantity: 1,
        unitPrice: layer.price,
        subtotal: layer.price,
      });
    }
  }
  return Array.from(map.values());
}

export function AdminStudioEnquiriesPage() {
  const [items, setItems] = useState<AdminStudioEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<AdminStudioEnquiry | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [enlargedPreview, setEnlargedPreview] = useState(false);

  const [existingOrder, setExistingOrder] = useState<{
    id: string;
    order_number: string;
  } | null>(null);
  const [confirmedPriceInput, setConfirmedPriceInput] = useState('');
  const [orderNotesInput, setOrderNotesInput] = useState('');
  const [creatingOrder, setCreatingOrder] = useState(false);

  useEffect(() => {
    if (!selected) {
      setExistingOrder(null);
      return;
    }
    setConfirmedPriceInput(
      selected.design?.pricing.estimatedTotal !== undefined
        ? String(selected.design.pricing.estimatedTotal)
        : ''
    );
    setOrderNotesInput('');
    fetchOrderByEnquiryId(selected.enquiry.id)
      .then((order) => setExistingOrder(order))
      .catch(() => setExistingOrder(null));
  }, [selected]);

  const handleConfirmCreateOrder = async () => {
    if (!selected || creatingOrder || existingOrder) return;

    const parsedTotal = confirmedPriceInput.trim()
      ? Number(confirmedPriceInput)
      : undefined;
    if (
      parsedTotal !== undefined &&
      (Number.isNaN(parsedTotal) || parsedTotal < 0)
    ) {
      setError('Confirmed total must be a valid non-negative number.');
      return;
    }

    if (
      !window.confirm(
        `Confirm and create an order for ${selected.enquiry.customer_name} (${selected.designRef})?`
      )
    ) {
      return;
    }

    setCreatingOrder(true);
    setError(null);
    setFeedback(null);
    try {
      const created = await createOrderFromEnquiry(
        selected.enquiry.id,
        parsedTotal,
        orderNotesInput
      );
      setExistingOrder({
        id: created.order_id,
        order_number: created.order_number,
      });
      setItems((prev) =>
        prev.map((item) =>
          item.enquiry.id === selected.enquiry.id
            ? {
                ...item,
                enquiry: { ...item.enquiry, status: 'responded' },
              }
            : item
        )
      );
      setSelected((prev) =>
        prev
          ? { ...prev, enquiry: { ...prev.enquiry, status: 'responded' } }
          : null
      );
      setFeedback(`Order ${created.order_number} created successfully.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create order.'
      );
    } finally {
      setCreatingOrder(false);
    }
  };

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCustomBouquetEnquiries();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load custom bouquet enquiries.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'all' && item.enquiry.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.designRef.toLowerCase().includes(q) ||
        item.enquiry.customer_name.toLowerCase().includes(q) ||
        item.enquiry.contact_number.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const handleStatusChange = async (
    id: string,
    nextStatus: DbEnquiryStatus
  ) => {
    setUpdatingStatus(true);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateEnquiryStatus(id, nextStatus);
      setItems((prev) =>
        prev.map((item) =>
          item.enquiry.id === id ? { ...item, enquiry: updated } : item
        )
      );
      if (selected?.enquiry.id === id) {
        setSelected((prev) => (prev ? { ...prev, enquiry: updated } : null));
      }
      setFeedback(`Updated status to "${STUDIO_STATUS_LABELS[nextStatus]}".`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update status.'
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleRefreshSignedUrls = async (item: AdminStudioEnquiry) => {
    const [freshPng, freshPdf] = await Promise.all([
      item.previewImagePath
        ? getSignedDesignPreviewUrl(item.previewImagePath)
        : null,
      item.specPdfPath ? getSignedDesignPreviewUrl(item.specPdfPath) : null,
    ]);

    setItems((prev) =>
      prev.map((i) =>
        i.enquiry.id === item.enquiry.id
          ? {
              ...i,
              signedPreviewUrl: freshPng ?? i.signedPreviewUrl,
              signedPdfUrl: freshPdf ?? i.signedPdfUrl,
            }
          : i
      )
    );
    if (selected?.enquiry.id === item.enquiry.id) {
      setSelected((prev) =>
        prev
          ? {
              ...prev,
              signedPreviewUrl: freshPng ?? prev.signedPreviewUrl,
              signedPdfUrl: freshPdf ?? prev.signedPdfUrl,
            }
          : null
      );
    }
  };

  const handleCopyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const giftCards = selected?.design
    ? selected.design.layers.filter((l) => l.isCard)
    : [];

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

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-4">
        <div className="flex flex-1 flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference ID, customer name, or phone..."
            aria-label="Search custom bouquet enquiries"
            className="min-h-10 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 text-sm sm:w-72"
          />
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-10 rounded-lg border border-border-subtle bg-ivory-cream px-3 text-sm"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {STUDIO_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => void loadEnquiries()}
          className="text-xs font-medium text-warm-taupe hover:text-charcoal"
        >
          Refresh
        </button>
      </div>

      {/* Selected Enquiry Details */}
      {selected && (
        <div className="space-y-6 rounded-xl border border-border-subtle bg-surface p-5 sm:p-6">
          {/* 1. Enquiry Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs font-semibold text-warm-taupe">
                  {selected.designRef}
                </span>
                <span className="rounded-full bg-dusty-rose/70 px-2.5 py-0.5 text-xs font-medium text-charcoal">
                  {STUDIO_STATUS_LABELS[selected.enquiry.status]}
                </span>
              </div>
              <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
                {selected.enquiry.customer_name}
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Submitted{' '}
                {new Date(selected.enquiry.created_at).toLocaleString()}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Update enquiry status"
                disabled={updatingStatus}
                value={selected.enquiry.status}
                onChange={(e) =>
                  void handleStatusChange(
                    selected.enquiry.id,
                    e.target.value as DbEnquiryStatus
                  )
                }
                className="min-h-9 rounded-lg border border-border-subtle bg-ivory-cream px-3 text-xs font-medium text-charcoal"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {STUDIO_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-muted hover:text-charcoal"
              >
                Close
              </button>
            </div>
          </div>

          {/* 2. Customer Information & 3. Bouquet Preview */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Bouquet Design Preview (PNG) */}
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-wider text-warm-taupe">
                Bouquet Design Preview
              </p>
              <div className="flex min-h-72 items-center justify-center rounded-xl border border-border-subtle bg-ivory-cream p-4">
                {selected.signedPreviewUrl ? (
                  <img
                    src={selected.signedPreviewUrl}
                    alt={`Design ${selected.designRef}`}
                    onError={() => void handleRefreshSignedUrls(selected)}
                    className="max-h-96 w-full object-contain"
                  />
                ) : (
                  <p className="text-xs text-muted">
                    Preview image unavailable.
                  </p>
                )}
              </div>
              {selected.signedPreviewUrl && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEnlargedPreview(true)}
                    className="btn-secondary text-xs"
                  >
                    Enlarge Preview
                  </button>
                  <a
                    href={selected.signedPreviewUrl}
                    download={`${selected.designRef}.png`}
                    className="btn-primary text-xs"
                  >
                    Download PNG
                  </a>
                </div>
              )}
            </div>

            {/* Customer Info + Pricing Summary */}
            <div className="space-y-4">
              <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-sm">
                <p className="text-xs font-medium uppercase tracking-wider text-warm-taupe">
                  Customer Information
                </p>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Name:</dt>
                    <dd className="font-medium text-charcoal">
                      {selected.enquiry.customer_name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Phone / WhatsApp:</dt>
                    <dd className="font-medium text-charcoal">
                      {selected.enquiry.contact_number}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Email:</dt>
                    <dd className="font-medium text-charcoal">
                      {selected.enquiry.email || 'Not provided'}
                    </dd>
                  </div>
                  <div className="pt-1">
                    <dt className="text-muted">Message:</dt>
                    <dd className="mt-1 whitespace-pre-wrap text-charcoal">
                      {selected.enquiry.message || 'Not provided'}
                    </dd>
                  </div>
                </dl>

                {/* Customer Communication Actions */}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-border-subtle pt-3">
                  <a
                    href={`tel:${selected.enquiry.contact_number}`}
                    className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-charcoal hover:bg-dusty-rose/40"
                  >
                    Call
                  </a>
                  <a
                    href={`https://api.whatsapp.com/send?phone=${selected.enquiry.contact_number.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-charcoal hover:bg-dusty-rose/40"
                  >
                    WhatsApp Customer
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyPhone(selected.enquiry.contact_number)
                    }
                    className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-charcoal hover:bg-dusty-rose/40"
                  >
                    {copiedPhone ? 'Copied!' : 'Copy Phone'}
                  </button>
                </div>
              </div>

              {/* Pricing Summary */}
              {selected.design && (
                <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs">
                  <p className="font-medium uppercase tracking-wider text-warm-taupe">
                    Pricing Summary
                  </p>
                  <dl className="mt-2.5 space-y-1.5 text-muted">
                    <div className="flex justify-between">
                      <dt>Flowers Subtotal</dt>
                      <dd className="text-charcoal">
                        {formatINR(selected.design.pricing.flowersSubtotal)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Wrappers Subtotal</dt>
                      <dd className="text-charcoal">
                        {formatINR(selected.design.pricing.wrappersSubtotal)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Ribbons Subtotal</dt>
                      <dd className="text-charcoal">
                        {formatINR(selected.design.pricing.ribbonsSubtotal)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Accessories Subtotal</dt>
                      <dd className="text-charcoal">
                        {formatINR(selected.design.pricing.accessoriesSubtotal)}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-3 flex justify-between border-t border-border-subtle pt-2.5 text-sm font-semibold text-charcoal">
                    <span>Estimated Grand Total</span>
                    <span>
                      {formatINR(selected.design.pricing.estimatedTotal)}
                    </span>
                  </div>
                </div>
              )}

              {/* Confirm & Create Order */}
              <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs">
                <p className="font-medium uppercase tracking-wider text-warm-taupe">
                  Order Confirmation
                </p>
                {existingOrder ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-charcoal">
                        Order Created: {existingOrder.order_number}
                      </p>
                      <p className="text-[11px] text-muted">
                        This enquiry has been converted to a confirmed order.
                      </p>
                    </div>
                    <Link
                      to={`/admin/orders?id=${existingOrder.id}`}
                      className="btn-primary text-xs"
                    >
                      View Order
                    </Link>
                  </div>
                ) : (
                  <div className="mt-3 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-[11px] text-muted">
                        Confirmed Price (INR)
                        <input
                          type="number"
                          min="0"
                          value={confirmedPriceInput}
                          onChange={(e) =>
                            setConfirmedPriceInput(e.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-charcoal"
                        />
                      </label>
                      <label className="block text-[11px] text-muted">
                        Admin Order Notes (optional)
                        <input
                          type="text"
                          value={orderNotesInput}
                          onChange={(e) => setOrderNotesInput(e.target.value)}
                          placeholder="Delivery date or notes"
                          className="mt-1 w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-charcoal"
                        />
                      </label>
                    </div>
                    <Button
                      type="button"
                      variant="primary"
                      disabled={creatingOrder}
                      onClick={() => void handleConfirmCreateOrder()}
                      className="w-full text-xs"
                    >
                      {creatingOrder
                        ? 'Creating Order...'
                        : 'Confirm & Create Order'}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. Specification PDF Preview & Actions */}
          <div className="space-y-3 border-t border-border-subtle pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium uppercase tracking-wider text-warm-taupe">
                Bouquet Specification PDF
              </p>
              {selected.signedPdfUrl && (
                <div className="flex flex-wrap gap-2">
                  <a
                    href={selected.signedPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-xs"
                  >
                    Open PDF
                  </a>
                  <a
                    href={selected.signedPdfUrl}
                    download={`${selected.designRef}.pdf`}
                    className="btn-primary text-xs"
                  >
                    Download PDF
                  </a>
                </div>
              )}
            </div>

            {selected.signedPdfUrl ? (
              <iframe
                src={selected.signedPdfUrl}
                title={`Specification PDF ${selected.designRef}`}
                className="h-96 w-full rounded-xl border border-border-subtle bg-ivory-cream"
              />
            ) : (
              <p className="rounded-xl border border-dashed border-border-subtle bg-ivory-cream p-4 text-xs text-muted">
                No specification PDF attached to this enquiry.
              </p>
            )}
          </div>

          {/* 5. Selected Bouquet Components (Grouped) */}
          {selected.design && selected.design.layers.length > 0 && (
            <div className="space-y-4 border-t border-border-subtle pt-5">
              <h3 className="font-heading text-xl font-medium text-charcoal">
                Selected Bouquet Components
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {PHYSICAL_CATEGORIES.map((cat) => {
                  const rows = groupCategoryLayers(selected.design!.layers, cat);
                  if (rows.length === 0) return null;
                  return (
                    <div
                      key={cat}
                      className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs"
                    >
                      <p className="font-medium uppercase tracking-wider text-warm-taupe">
                        {cat}
                      </p>
                      <ul className="mt-2.5 space-y-2">
                        {rows.map((row) => (
                          <li
                            key={row.assetId}
                            className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface px-3 py-2"
                          >
                            <div>
                              <p className="font-medium text-charcoal">
                                {row.name} &times;{row.quantity}
                              </p>
                              <p className="text-[11px] text-muted">
                                Unit: {formatINR(row.unitPrice)}
                              </p>
                            </div>
                            <span className="font-semibold text-charcoal">
                              {formatINR(row.subtotal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}

                {giftCards.length > 0 && (
                  <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs sm:col-span-2">
                    <p className="font-medium uppercase tracking-wider text-warm-taupe">
                      Gift Card
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {giftCards.map((card) => (
                        <li
                          key={card.id}
                          className="rounded-lg border border-border-subtle bg-surface px-3 py-2"
                        >
                          <div className="flex justify-between font-medium text-charcoal">
                            <span>{card.name}</span>
                            <span>{formatINR(card.price)}</span>
                          </div>
                          <p className="mt-1 italic text-muted">
                            Message:{' '}
                            {card.cardMessage?.trim()
                              ? `"${card.cardMessage.trim()}"`
                              : 'Not provided'}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. Optional Collapsed Technical Details */}
          {selected.design && (
            <details className="border-t border-border-subtle pt-4 text-xs text-muted">
              <summary className="cursor-pointer font-medium hover:text-charcoal">
                Technical Details (Raw Design JSON)
              </summary>
              <pre className="mt-3 max-h-64 overflow-auto rounded-lg border border-border-subtle bg-ivory-cream p-3 font-mono text-[11px] text-charcoal">
                {JSON.stringify(selected.design, null, 2)}
              </pre>
            </details>
          )}
        </div>
      )}

      {/* Enlarged PNG Modal */}
      {enlargedPreview && selected?.signedPreviewUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/70 p-4"
          onClick={() => setEnlargedPreview(false)}
        >
          <div
            className="max-h-[90vh] max-w-2xl rounded-2xl bg-surface p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setEnlargedPreview(false)}
                className="rounded-lg border border-border-subtle px-3 py-1 text-xs font-medium text-charcoal"
              >
                Close
              </button>
            </div>
            <img
              src={selected.signedPreviewUrl}
              alt={`Enlarged ${selected.designRef}`}
              className="max-h-[80vh] w-full object-contain"
            />
          </div>
        </div>
      )}

      {/* Enquiries Table */}
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface p-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-muted">
            Loading custom bouquet enquiries...
          </p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            {items.length === 0
              ? 'No custom bouquet enquiries yet.'
              : 'No enquiries match your search or filter.'}
          </p>
        ) : (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs uppercase text-muted">
                <th className="py-2.5 pr-4 font-medium">Preview</th>
                <th className="py-2.5 pr-4 font-medium">Reference</th>
                <th className="py-2.5 pr-4 font-medium">Customer</th>
                <th className="py-2.5 pr-4 font-medium">Items / Total</th>
                <th className="py-2.5 pr-4 font-medium">Date</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filtered.map((item) => (
                <tr key={item.enquiry.id}>
                  <td className="py-3 pr-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-ivory-cream p-1">
                      {item.signedPreviewUrl ? (
                        <img
                          src={item.signedPreviewUrl}
                          alt={item.designRef}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-muted">No img</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-charcoal">
                    {item.designRef}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-charcoal">
                      {item.enquiry.customer_name}
                    </p>
                    <p className="text-xs text-muted">
                      {item.enquiry.contact_number}
                      {item.enquiry.email ? ` · ${item.enquiry.email}` : ''}
                    </p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-charcoal">
                    {item.design
                      ? `${item.design.pricing.itemCount} items · ${formatINR(
                          item.design.pricing.estimatedTotal
                        )}`
                      : '—'}
                  </td>
                  <td className="py-3 pr-4 text-xs text-muted">
                    {new Date(item.enquiry.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-dusty-rose/70 px-2.5 py-0.5 text-xs font-medium text-charcoal">
                      {STUDIO_STATUS_LABELS[item.enquiry.status]}
                    </span>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(item);
                        setEnlargedPreview(false);
                      }}
                      className="text-xs font-medium text-charcoal underline underline-offset-4"
                    >
                      View Details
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
