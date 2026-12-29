import { useEffect, useState } from 'react';
import {
  updateOrderNotes,
  type DbOrder,
} from '@/features/admin/services/adminOrdersService';

interface OrderNotesSectionProps {
  order: DbOrder;
  onUpdated: (updatedOrder: DbOrder) => void;
}

const MAX_NOTES_LENGTH = 2000;

export function OrderNotesSection({
  order,
  onUpdated,
}: OrderNotesSectionProps) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState(order.notes ?? '');

  useEffect(() => {
    setDraft(order.notes ?? '');
    setEditing(false);
    setConfirming(false);
    setError(null);
  }, [order.id, order.notes]);

  const existingNote = (order.notes ?? '').trim();
  const trimmedDraft = draft.trim();
  const isUnchanged = trimmedDraft === existingNote;
  const isWhitespaceOnlyNew = !existingNote && trimmedDraft.length === 0;
  const isOverLimit = draft.length > MAX_NOTES_LENGTH;
  const isClearing = Boolean(existingNote) && trimmedDraft.length === 0;
  const canSave =
    !isUnchanged && !isWhitespaceOnlyNew && !isOverLimit && !saving;

  const handleCancel = () => {
    setDraft(order.notes ?? '');
    setEditing(false);
    setConfirming(false);
    setError(null);
  };

  const handleConfirmSave = async () => {
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateOrderNotes(order.id, trimmedDraft);
      setEditing(false);
      setConfirming(false);
      onUpdated(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update internal notes.'
      );
      setConfirming(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-border-subtle bg-ivory-cream p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="font-medium uppercase tracking-wider text-warm-taupe">
            Internal Order Notes
          </p>
          <span className="rounded-full border border-border-subtle bg-surface px-2 py-0.5 text-[10px] font-medium text-muted">
            Admin only
          </span>
        </div>

        {!editing && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setEditing(true);
            }}
            className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-charcoal hover:border-warm-taupe"
          >
            {existingNote ? 'Edit Notes' : 'Add Notes'}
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

      {!editing && (
        <div className="mt-3">
          {existingNote ? (
            <p className="whitespace-pre-wrap rounded-lg border border-border-subtle bg-surface px-3 py-2.5 text-xs leading-relaxed text-charcoal">
              {order.notes}
            </p>
          ) : (
            <p className="text-xs text-muted">No internal notes added yet.</p>
          )}
        </div>
      )}

      {editing && !confirming && (
        <div className="mt-3 space-y-2.5">
          <textarea
            rows={4}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add internal preparation, packaging, or delivery notes (visible only to admins)..."
            aria-label="Internal order notes"
            className="w-full rounded-lg border border-border-subtle bg-surface p-2.5 text-xs text-charcoal"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-[11px] ${
                isOverLimit ? 'font-medium text-red-700' : 'text-muted'
              }`}
            >
              {draft.length} / {MAX_NOTES_LENGTH} characters
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-muted hover:text-charcoal"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!canSave}
                onClick={() => setConfirming(true)}
                className="btn-primary text-xs disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isClearing ? 'Clear Note' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {editing && confirming && (
        <div
          role="dialog"
          aria-label="Confirm internal notes update"
          className="mt-3 space-y-3 rounded-lg border border-warm-taupe/40 bg-surface p-3"
        >
          <p className="font-medium text-charcoal">
            {isClearing
              ? 'Confirm Clearing Internal Note'
              : 'Confirm Internal Note Update'}
          </p>

          {existingNote && (
            <div>
              <p className="text-[11px] font-medium text-muted">
                Previous Note:
              </p>
              <p className="mt-1 whitespace-pre-wrap rounded border border-border-subtle bg-ivory-cream px-2.5 py-1.5 text-xs text-muted">
                {existingNote}
              </p>
            </div>
          )}

          <div>
            <p className="text-[11px] font-medium text-muted">New Note:</p>
            <p className="mt-1 whitespace-pre-wrap rounded border border-border-subtle bg-ivory-cream px-2.5 py-1.5 text-xs text-charcoal">
              {trimmedDraft || 'Cleared (empty)'}
            </p>
          </div>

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
              disabled={!canSave}
              onClick={() => void handleConfirmSave()}
              className="btn-primary text-xs disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Confirm Save'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
