import { useStudioStore } from '@/features/studio/store/useStudioStore';

interface StudioToolbarProps {
  onPreview?: () => void;
  onExportPng?: () => void;
}

export function StudioToolbar({ onPreview, onExportPng }: StudioToolbarProps) {
  const {
    layers,
    past,
    future,
    zoom,
    lastSavedAt,
    undo,
    redo,
    zoomIn,
    zoomOut,
    resetZoom,
    saveDesign,
    clearSavedDesign,
  } = useStudioStore();

  const handleResetDesign = () => {
    if (layers.length === 0) return;
    if (
      window.confirm(
        'Reset your current bouquet design and clear the saved draft?'
      )
    ) {
      clearSavedDesign();
    }
  };

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs">
      {/* Undo / Redo */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={undo}
          disabled={past.length === 0}
          title="Undo (Ctrl+Z)"
          className="rounded-lg border border-border-subtle bg-ivory-cream px-2.5 py-1 font-medium text-charcoal disabled:opacity-40"
        >
          Undo
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={future.length === 0}
          title="Redo (Ctrl+Shift+Z)"
          className="rounded-lg border border-border-subtle bg-ivory-cream px-2.5 py-1 font-medium text-charcoal disabled:opacity-40"
        >
          Redo
        </button>
      </div>

      {/* Zoom Controls */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={zoomOut}
          aria-label="Zoom out"
          className="rounded-lg border border-border-subtle bg-ivory-cream px-2 py-1 font-medium text-charcoal"
        >
          &minus;
        </button>
        <span className="min-w-11 text-center font-medium text-charcoal">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={zoomIn}
          aria-label="Zoom in"
          className="rounded-lg border border-border-subtle bg-ivory-cream px-2 py-1 font-medium text-charcoal"
        >
          +
        </button>
        <button
          type="button"
          onClick={resetZoom}
          className="rounded-lg border border-border-subtle bg-ivory-cream px-2.5 py-1 font-medium text-charcoal"
        >
          Fit
        </button>
      </div>

      {/* Save & Reset */}
      <div className="flex items-center gap-2">
        {lastSavedAt && (
          <span className="hidden text-[11px] text-muted sm:inline">
            Saved {lastSavedAt}
          </span>
        )}
        <button
          type="button"
          onClick={saveDesign}
          className="rounded-lg border border-border-subtle bg-ivory-cream px-2.5 py-1 font-medium text-charcoal hover:bg-dusty-rose/40"
        >
          Save
        </button>
        {onPreview && (
          <button
            type="button"
            onClick={onPreview}
            disabled={layers.length === 0}
            className="rounded-lg border border-border-subtle bg-ivory-cream px-2.5 py-1 font-medium text-charcoal hover:bg-dusty-rose/40 disabled:opacity-40"
          >
            Preview
          </button>
        )}
        {onExportPng && (
          <button
            type="button"
            onClick={onExportPng}
            disabled={layers.length === 0}
            className="rounded-lg bg-charcoal px-2.5 py-1 font-medium text-ivory-cream disabled:opacity-40"
          >
            Export PNG
          </button>
        )}
        <button
          type="button"
          onClick={handleResetDesign}
          disabled={layers.length === 0}
          className="rounded-lg border border-border-subtle px-2.5 py-1 font-medium text-red-700 hover:bg-red-50 disabled:opacity-40"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
