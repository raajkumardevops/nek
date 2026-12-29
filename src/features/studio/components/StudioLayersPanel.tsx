import { StudioPricingSummary } from '@/features/studio/components/StudioPricingSummary';
import { useStudioStore } from '@/features/studio/store/useStudioStore';

export function StudioLayersPanel() {
  const {
    layers,
    selectedLayerId,
    selectLayer,
    removeLayer,
    moveLayer,
    duplicateLayer,
    resetLayerTransform,
    updateLayerTransform,
    clearStudio,
  } = useStudioStore();

  const selectedLayer = layers.find((l) => l.id === selectedLayerId) ?? null;

  const numInputClass =
    'mt-1 w-full rounded-lg border border-border-subtle bg-surface px-2 py-1 text-xs text-charcoal focus:border-warm-taupe focus:outline-none';

  return (
    <div className="flex h-full flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-2xl font-medium text-charcoal">
          Layers
        </h2>
        {layers.length > 0 && (
          <button
            type="button"
            onClick={clearStudio}
            className="text-xs text-muted underline hover:text-charcoal"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Selected Elements List */}
      {layers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-subtle bg-ivory-cream/60 p-4 text-center text-xs text-muted">
          No elements added yet.
        </div>
      ) : (
        <ul className="max-h-56 space-y-2 overflow-y-auto pr-0.5">
          {[...layers].reverse().map((layer, revIdx) => {
            const actualIndex = layers.length - 1 - revIdx;
            const isSelected = layer.id === selectedLayerId;

            return (
              <li
                key={layer.id}
                className={`flex items-center justify-between gap-2 rounded-xl border p-2 transition-colors ${
                  isSelected
                    ? 'border-charcoal bg-dusty-rose/45'
                    : 'border-border-subtle bg-surface'
                }`}
              >
                <button
                  type="button"
                  onClick={() => selectLayer(layer.id)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ivory-cream p-1">
                    <img
                      src={layer.imageUrl}
                      alt={layer.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-charcoal">
                      {layer.name}
                    </p>
                    <p className="text-[11px] text-muted">{layer.category}</p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1 text-[11px]">
                  <button
                    type="button"
                    disabled={actualIndex === layers.length - 1}
                    onClick={() => moveLayer(layer.id, 'up')}
                    aria-label={`Bring ${layer.name} forward`}
                    title="Bring Forward"
                    className="rounded border border-border-subtle px-1.5 py-0.5 disabled:opacity-35"
                  >
                    &uarr;
                  </button>
                  <button
                    type="button"
                    disabled={actualIndex === 0}
                    onClick={() => moveLayer(layer.id, 'down')}
                    aria-label={`Send ${layer.name} backward`}
                    title="Send Backward"
                    className="rounded border border-border-subtle px-1.5 py-0.5 disabled:opacity-35"
                  >
                    &darr;
                  </button>
                  <button
                    type="button"
                    onClick={() => removeLayer(layer.id)}
                    aria-label={`Remove ${layer.name}`}
                    title="Delete"
                    className="rounded px-1.5 py-0.5 text-red-700 hover:bg-red-50"
                  >
                    &times;
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Advanced Properties Panel */}
      <div className="mt-auto rounded-xl border border-border-subtle bg-ivory-cream p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-warm-taupe">
          Element Properties
        </p>

        {selectedLayer ? (
          <div className="mt-3 space-y-3 text-xs text-charcoal">
            <p className="font-medium">{selectedLayer.name}</p>

            {/* Position & Size */}
            <div className="grid grid-cols-2 gap-2">
              <label className="block text-[11px] text-muted">
                X
                <input
                  type="number"
                  value={Math.round(selectedLayer.x)}
                  onChange={(e) =>
                    updateLayerTransform(selectedLayer.id, {
                      x: Number(e.target.value) || 0,
                    })
                  }
                  className={numInputClass}
                />
              </label>
              <label className="block text-[11px] text-muted">
                Y
                <input
                  type="number"
                  value={Math.round(selectedLayer.y)}
                  onChange={(e) =>
                    updateLayerTransform(selectedLayer.id, {
                      y: Number(e.target.value) || 0,
                    })
                  }
                  className={numInputClass}
                />
              </label>
              <label className="block text-[11px] text-muted">
                Width
                <input
                  type="number"
                  min={40}
                  max={600}
                  value={Math.round(selectedLayer.width)}
                  onChange={(e) =>
                    updateLayerTransform(selectedLayer.id, {
                      width: Math.max(40, Number(e.target.value) || 40),
                    })
                  }
                  className={numInputClass}
                />
              </label>
              <label className="block text-[11px] text-muted">
                Height
                <input
                  type="number"
                  min={40}
                  max={750}
                  value={Math.round(selectedLayer.height)}
                  onChange={(e) =>
                    updateLayerTransform(selectedLayer.id, {
                      height: Math.max(40, Number(e.target.value) || 40),
                    })
                  }
                  className={numInputClass}
                />
              </label>
            </div>

            {/* Rotation & Opacity */}
            <div className="grid grid-cols-2 gap-2">
              <label className="block text-[11px] text-muted">
                Rotation (&deg;)
                <input
                  type="number"
                  value={Math.round(selectedLayer.rotation)}
                  onChange={(e) =>
                    updateLayerTransform(selectedLayer.id, {
                      rotation: Number(e.target.value) || 0,
                    })
                  }
                  className={numInputClass}
                />
              </label>
              <label className="block text-[11px] text-muted">
                Opacity ({Math.round(selectedLayer.opacity * 100)}%)
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={selectedLayer.opacity}
                  onChange={(e) =>
                    updateLayerTransform(selectedLayer.id, {
                      opacity: Number(e.target.value),
                    })
                  }
                  className="mt-2 w-full accent-charcoal"
                />
              </label>
            </div>

            {/* Flip Controls */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  updateLayerTransform(selectedLayer.id, {
                    flipX: !selectedLayer.flipX,
                  })
                }
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                  selectedLayer.flipX
                    ? 'border-charcoal bg-dusty-rose/60'
                    : 'border-border-subtle bg-surface'
                }`}
              >
                Flip Horizontal
              </button>
              <button
                type="button"
                onClick={() =>
                  updateLayerTransform(selectedLayer.id, {
                    flipY: !selectedLayer.flipY,
                  })
                }
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                  selectedLayer.flipY
                    ? 'border-charcoal bg-dusty-rose/60'
                    : 'border-border-subtle bg-surface'
                }`}
              >
                Flip Vertical
              </button>
            </div>

            {/* Gift Card Personalisation */}
            {selectedLayer.isCard && (
              <div className="space-y-2 border-t border-border-subtle pt-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-warm-taupe">
                  Gift Card Message
                </p>
                <textarea
                  rows={2}
                  value={selectedLayer.cardMessage ?? ''}
                  onChange={(e) =>
                    updateLayerTransform(selectedLayer.id, {
                      cardMessage: e.target.value,
                    })
                  }
                  placeholder="Write your card message..."
                  className="w-full rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-charcoal focus:border-warm-taupe focus:outline-none"
                />
                <label className="block text-[11px] text-muted">
                  Font Size ({selectedLayer.cardFontSize ?? 18}px)
                  <input
                    type="range"
                    min={12}
                    max={32}
                    step={1}
                    value={selectedLayer.cardFontSize ?? 18}
                    onChange={(e) =>
                      updateLayerTransform(selectedLayer.id, {
                        cardFontSize: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full accent-charcoal"
                  />
                </label>
              </div>
            )}

            {/* Layer & Action Controls */}
            <div className="grid grid-cols-2 gap-1.5 border-t border-border-subtle pt-3">
              <button
                type="button"
                onClick={() => moveLayer(selectedLayer.id, 'front')}
                className="rounded-lg border border-border-subtle bg-surface px-2 py-1.5 text-[11px] font-medium hover:bg-dusty-rose/40"
              >
                To Front
              </button>
              <button
                type="button"
                onClick={() => moveLayer(selectedLayer.id, 'back')}
                className="rounded-lg border border-border-subtle bg-surface px-2 py-1.5 text-[11px] font-medium hover:bg-dusty-rose/40"
              >
                To Back
              </button>
              <button
                type="button"
                onClick={() => duplicateLayer(selectedLayer.id)}
                className="rounded-lg border border-border-subtle bg-surface px-2 py-1.5 text-[11px] font-medium hover:bg-dusty-rose/40"
              >
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => resetLayerTransform(selectedLayer.id)}
                className="rounded-lg border border-border-subtle bg-surface px-2 py-1.5 text-[11px] font-medium hover:bg-dusty-rose/40"
              >
                Reset
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-xs text-muted">
            Select an element on the canvas or in Layers to edit its position,
            size, flip, opacity, or card message.
          </p>
        )}

        <div className="mt-4">
          <StudioPricingSummary />
        </div>
      </div>
    </div>
  );
}
