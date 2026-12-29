import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import {
  fetchDashboardStats,
  formatEnquiryStatusLabel,
  formatEnquiryTypeLabel,
  type DashboardStats,
} from '@/services/enquiryService';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
        Loading dashboard statistics...
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="space-y-4 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        <p>{error ?? 'Unable to load dashboard statistics.'}</p>
        <Button variant="secondary" onClick={() => void loadStats()}>
          Retry
        </Button>
      </div>
    );
  }

  const summaryCards = [
    { label: 'Total Products', value: stats.totalProducts, to: '/admin/products' },
    { label: 'Total Collections', value: stats.totalCollections, to: '/admin/categories' },
    { label: 'Total Enquiries', value: stats.totalEnquiries, to: '/admin/enquiries' },
    { label: 'Pending (New)', value: stats.pendingEnquiries, to: '/admin/enquiries?status=new' },
    { label: 'In Progress', value: stats.inProgressEnquiries, to: '/admin/enquiries?status=in_progress' },
    { label: 'Order Progress', value: stats.orderProgressCount, to: '/admin/orders' },
    { label: 'Custom Bouquets', value: stats.customBouquetsCount, to: '/admin/studio-enquiries' },
  ];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className="block cursor-pointer rounded-xl border border-border-subtle bg-surface p-5 transition hover:border-warm-taupe hover:shadow-sm"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              {card.label}
            </p>
            <p className="mt-2 font-heading text-3xl font-semibold text-charcoal">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl border border-border-subtle bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-body text-sm font-semibold text-charcoal">
            Quick Actions
          </h2>
          <button
            type="button"
            onClick={() => void loadStats()}
            className="text-xs font-medium text-warm-taupe hover:text-charcoal"
          >
            Refresh Stats
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <ButtonLink to="/admin/products" variant="primary" className="text-sm">
            Manage Products
          </ButtonLink>
          <ButtonLink to="/admin/enquiries" variant="secondary" className="text-sm">
            View Enquiries
          </ButtonLink>
          <ButtonLink to="/admin/categories" variant="secondary" className="text-sm">
            Manage Collections
          </ButtonLink>
        </div>
      </div>

      {/* Recent Enquiries */}
      <div className="rounded-xl border border-border-subtle bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-body text-sm font-semibold text-charcoal">
            Recent Enquiries
          </h2>
          <Link
            to="/admin/enquiries"
            className="text-xs font-medium text-warm-taupe hover:text-charcoal"
          >
            View All &rarr;
          </Link>
        </div>

        {stats.recentEnquiries.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted">
            No enquiries have been submitted yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs uppercase text-muted">
                  <th className="py-2.5 pr-4 font-medium">Customer</th>
                  <th className="py-2.5 pr-4 font-medium">Type</th>
                  <th className="py-2.5 pr-4 font-medium">Subject</th>
                  <th className="py-2.5 pr-4 font-medium">Date</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {stats.recentEnquiries.map((enq) => (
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
                      <Link
                        to={`/admin/enquiries?id=${enq.id}`}
                        className="text-xs font-medium text-charcoal underline underline-offset-4"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
