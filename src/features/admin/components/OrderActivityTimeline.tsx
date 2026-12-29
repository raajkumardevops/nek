import { useCallback, useEffect, useState } from 'react';
import {
  fetchOrderHistory,
  ORDER_STATUS_LABELS,
  type DbOrderHistoryEvent,
  type DbOrderStatus,
} from '@/features/admin/services/adminOrdersService';

interface OrderActivityTimelineProps {
  orderId: string;
  refreshKey?: number;
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
  partially_refunded: 'Partially Refunded',
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cod: 'COD',
  online: 'Online',
};

function formatEventValue(
  eventType: DbOrderHistoryEvent['event_type'],
  value: string | null
): string {
  if (!value) return 'None';
  if (eventType === 'order_status') {
    return ORDER_STATUS_LABELS[value as DbOrderStatus] ?? value;
  }
  if (eventType === 'payment_status') {
    return PAYMENT_STATUS_LABELS[value] ?? value.replace(/_/g, ' ');
  }
  if (eventType === 'payment_method') {
    return PAYMENT_METHOD_LABELS[value] ?? value.toUpperCase();
  }
  return value;
}

function getEventTitle(event: DbOrderHistoryEvent): string {
  switch (event.event_type) {
    case 'order_status':
      return 'Order status updated';
    case 'payment_status':
      return 'Payment status updated';
    case 'payment_method':
      return 'Payment method updated';
    case 'note':
      return event.previous_value ? 'Admin note updated' : 'Admin note added';
  }
}

function EventIcon({
  eventType,
}: {
  eventType: DbOrderHistoryEvent['event_type'];
}) {
  const baseClass = 'h-4 w-4 text-charcoal';

  if (eventType === 'order_status') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={baseClass}
        aria-hidden="true"
      >
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
      </svg>
    );
  }

  if (eventType === 'payment_status') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={baseClass}
        aria-hidden="true"
      >
        <rect width="20" height="14" x="2" y="5" rx="2" />
        <line x1="2" x2="22" y1="10" y2="10" />
      </svg>
    );
  }

  if (eventType === 'payment_method') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={baseClass}
        aria-hidden="true"
      >
        <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
        <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={baseClass}
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function OrderActivityTimeline({
  orderId,
  refreshKey = 0,
}: OrderActivityTimelineProps) {
  const [events, setEvents] = useState<DbOrderHistoryEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOrderHistory(orderId);
      setEvents(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load order activity.'
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory, refreshKey]);

  return (
    <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wider text-warm-taupe">
          Order Activity
        </p>
        {!loading && !error && events.length > 0 && (
          <span className="text-[11px] text-muted">
            {events.length} {events.length === 1 ? 'event' : 'events'}
          </span>
        )}
      </div>

      {loading ? (
        <div className="mt-4 space-y-3" aria-label="Loading order activity">
          {[0, 1].map((item) => (
            <div key={item} className="flex gap-3">
              <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-dusty-rose/60" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-3 w-1/3 animate-pulse rounded bg-dusty-rose/60" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-dusty-rose/40" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadHistory()}
            className="font-medium underline underline-offset-2 hover:text-red-950"
          >
            Retry
          </button>
        </div>
      ) : events.length === 0 ? (
        <p className="mt-3 text-xs text-muted">No activity recorded yet.</p>
      ) : (
        <ol className="mt-4 space-y-0">
          {events.map((event, index) => {
            const isLast = index === events.length - 1;
            const showTransition = event.event_type !== 'note';
            const noteText =
              event.event_type === 'note'
                ? event.note ?? event.new_value
                : event.note;

            return (
              <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute left-4 top-8 bottom-0 w-px bg-border-subtle"
                  />
                )}
                <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface">
                  <EventIcon eventType={event.event_type} />
                </div>

                <div className="min-w-0 flex-1 pt-0.5 text-xs">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <p className="font-medium text-charcoal">
                      {getEventTitle(event)}
                    </p>
                    <time
                      dateTime={event.created_at}
                      className="text-[11px] text-muted"
                    >
                      {new Date(event.created_at).toLocaleString()}
                    </time>
                  </div>

                  {showTransition && (
                    <p className="mt-1 text-charcoal/90">
                      <span className="text-muted">
                        {formatEventValue(event.event_type, event.previous_value)}
                      </span>
                      <span className="mx-1.5 text-warm-taupe">&rarr;</span>
                      <span className="font-medium text-charcoal">
                        {formatEventValue(event.event_type, event.new_value)}
                      </span>
                    </p>
                  )}

                  {noteText && (
                    <p className="mt-1.5 whitespace-pre-wrap rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-charcoal">
                      {noteText}
                    </p>
                  )}

                  <p className="mt-1 text-[11px] text-muted">
                    Updated by {event.changed_by ? 'Admin' : 'System'}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
