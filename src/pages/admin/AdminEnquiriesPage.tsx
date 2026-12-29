import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  fetchAllEnquiries,
  formatEnquiryStatusLabel,
  formatEnquiryTypeLabel,
  updateEnquiryStatus,
  type DbEnquiry,
  type DbEnquiryStatus,
} from '@/services/enquiryService';

const STATUS_OPTIONS: DbEnquiryStatus[] = [
  'new',
  'in_progress',
  'responded',
  'closed',
];

export function AdminEnquiriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [enquiries, setEnquiries] = useState<DbEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const initialStatus = searchParams.get('status');
  const [statusFilter, setStatusFilter] = useState(
    initialStatus && ['new', 'in_progress', 'responded', 'closed'].includes(initialStatus)
      ? initialStatus
      : 'all'
  );
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedEnquiry, setSelectedEnquiry] = useState<DbEnquiry | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllEnquiries();
      setEnquiries(data);

      const requestedId = searchParams.get('id');
      if (requestedId) {
        const match = data.find((e) => e.id === requestedId);
        if (match) setSelectedEnquiry(match);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load enquiries.'
      );
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    void loadEnquiries();
  }, [loadEnquiries]);

  const filtered = useMemo(() => {
    return enquiries.filter((e) => {
      const matchesStatus =
        statusFilter === 'all' || e.status === statusFilter;
      const matchesType =
        typeFilter === 'all' || e.enquiry_type === typeFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        e.customer_name.toLowerCase().includes(q) ||
        (e.email?.toLowerCase().includes(q) ?? false) ||
        e.subject.toLowerCase().includes(q);
      return matchesStatus && matchesType && matchesSearch;
    });
  }, [enquiries, search, statusFilter, typeFilter]);

  const handleStatusChange = async (
    id: string,
    nextStatus: DbEnquiryStatus
  ) => {
    setUpdatingStatus(true);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateEnquiryStatus(id, nextStatus);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)));
      if (selectedEnquiry?.id === id) {
        setSelectedEnquiry(updated);
      }
      setFeedback(
        `Updated status to "${formatEnquiryStatusLabel(nextStatus)}".`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update enquiry status.'
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const closeDetails = () => {
    setSelectedEnquiry(null);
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

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-xl border border-border-subtle bg-surface p-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer, email, or subject..."
          aria-label="Search enquiries"
          className="min-h-10 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 text-sm sm:w-64"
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
              {formatEnquiryStatusLabel(s)}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by enquiry type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="min-h-10 rounded-lg border border-border-subtle bg-ivory-cream px-3 text-sm"
        >
          <option value="all">All Types</option>
          <option value="product_enquiry">Product Enquiry</option>
          <option value="custom_gift_request">Custom Gift Request</option>
          <option value="order_question">Order-Related Question</option>
          <option value="general_question">General Question</option>
          <option value="other">Other</option>
        </select>
      </div>

      {/* Enquiry Details Panel */}
      {selectedEnquiry && (
        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-warm-taupe">
                {formatEnquiryTypeLabel(selectedEnquiry.enquiry_type)} ·{' '}
                {new Date(selectedEnquiry.created_at).toLocaleString()}
              </p>
              <h2 className="mt-1 font-heading text-2xl font-medium text-charcoal">
                {selectedEnquiry.subject}
              </h2>
            </div>
            <button
              type="button"
              onClick={closeDetails}
              className="text-xs text-muted hover:text-charcoal"
            >
              Close
            </button>
          </div>

          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <span className="text-xs text-muted">Customer:</span>
              <p className="font-medium text-charcoal">
                {selectedEnquiry.customer_name}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted">Email:</span>
              <p className="font-medium text-charcoal">
                {selectedEnquiry.email ?? '—'}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted">Contact Number:</span>
              <p className="font-medium text-charcoal">
                {selectedEnquiry.contact_number}
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-border-subtle bg-ivory-cream p-4 text-sm text-charcoal">
            <pre className="whitespace-pre-wrap font-body text-sm leading-relaxed">
              {selectedEnquiry.message}
            </pre>
          </div>

          {selectedEnquiry.customisation_details &&
            Object.keys(selectedEnquiry.customisation_details).length > 0 && (
              <div className="mt-4 rounded-lg border border-border-subtle bg-ivory-cream p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-warm-taupe">
                  Customisation Details
                </p>
                <dl className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                  {Object.entries(selectedEnquiry.customisation_details).map(
                    ([key, val]) => (
                      <div key={key}>
                        <dt className="text-muted capitalize">
                          {key.replace(/_/g, ' ')}:
                        </dt>
                        <dd className="font-medium text-charcoal">{val}</dd>
                      </div>
                    )
                  )}
                </dl>
              </div>
            )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="text-xs font-medium text-muted">
              Update Status:
            </label>
            <select
              disabled={updatingStatus}
              value={selectedEnquiry.status}
              onChange={(e) =>
                void handleStatusChange(
                  selectedEnquiry.id,
                  e.target.value as DbEnquiryStatus
                )
              }
              className="min-h-9 rounded-lg border border-border-subtle bg-ivory-cream px-3 text-xs font-medium"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {formatEnquiryStatusLabel(s)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Enquiries Table */}
      <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface p-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-muted">
            Loading enquiries...
          </p>
        ) : filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            {enquiries.length === 0
              ? 'No enquiries have been submitted yet.'
              : 'No enquiries match your current filters.'}
          </p>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs uppercase text-muted">
                <th className="py-2.5 pr-4 font-medium">Customer</th>
                <th className="py-2.5 pr-4 font-medium">Type</th>
                <th className="py-2.5 pr-4 font-medium">Subject</th>
                <th className="py-2.5 pr-4 font-medium">Received</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {filtered.map((enq) => (
                <tr key={enq.id}>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-charcoal">
                      {enq.customer_name}
                    </p>
                    {enq.email && (
                      <p className="text-xs text-muted">{enq.email}</p>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-muted">
                    {formatEnquiryTypeLabel(enq.enquiry_type)}
                  </td>
                  <td className="py-3 pr-4 text-muted">{enq.subject}</td>
                  <td className="py-3 pr-4 text-muted">
                    {new Date(enq.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-dusty-rose/70 px-2.5 py-0.5 text-xs font-medium text-charcoal">
                      {formatEnquiryStatusLabel(enq.status)}
                    </span>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => setSelectedEnquiry(enq)}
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
