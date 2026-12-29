import { useEffect, useMemo, useState } from 'react';
import { StudioAssetLibrary } from '@/features/studio/components/StudioAssetLibrary';
import { StudioCanvas } from '@/features/studio/components/StudioCanvas';
import { StudioLayersPanel } from '@/features/studio/components/StudioLayersPanel';
import { useStudioStore } from '@/features/studio/store/useStudioStore';
import {
  calculateStudioPricing,
  formatINR,
} from '@/features/studio/utils/studioPricing';

export function StudioPage() {
  const [mobileSheet, setMobileSheet] = useState<'none' | 'assets' | 'layers'>(
    'none'
  );
  const { layers, selectedLayerId, removeLayer, undo, redo } = useStudioStore();
  const pricing = useMemo(() => calculateStudioPricing(layers), [layers]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (isInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if (
        (e.key === 'Delete' || e.key === 'Backspace') &&
        selectedLayerId
      ) {
        e.preventDefault();
        removeLayer(selectedLayerId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLayerId, removeLayer, undo, redo]);

  return (
    <section className="bg-ivory-cream py-6 sm:py-8">
      <div className="nek-container">
        {/* Desktop 3-Panel Studio Layout */}
        <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)_300px] lg:items-start">
          {/* Left Panel (Desktop) */}
          <aside className="hidden rounded-2xl border border-border-subtle bg-surface p-4 lg:block lg:max-h-[720px] lg:overflow-y-auto">
            <StudioAssetLibrary />
          </aside>

          {/* Centre Panel (Always Visible) */}
          <div className="min-w-0">
            <StudioCanvas />
          </div>

          {/* Right Panel (Desktop) */}
          <aside className="hidden rounded-2xl border border-border-subtle bg-surface p-4 lg:block lg:max-h-[720px] lg:overflow-y-auto">
            <StudioLayersPanel />
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 border-t border-border-subtle bg-surface px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() =>
            setMobileSheet((prev) => (prev === 'assets' ? 'none' : 'assets'))
          }
          className="btn-primary flex-1 text-xs"
        >
          {mobileSheet === 'assets' ? 'Close Assets' : 'Add Elements'}
        </button>
        <button
          type="button"
          onClick={() =>
            setMobileSheet((prev) => (prev === 'layers' ? 'none' : 'layers'))
          }
          className="btn-secondary flex-1 text-xs"
        >
          {selectedLayerId ? 'Properties' : `Layers (${layers.length})`} ·{' '}
          {formatINR(pricing.grandTotal)}
        </button>
      </div>

      {/* Mobile Bottom Sheet / Drawer */}
      {mobileSheet !== 'none' && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end bg-charcoal/40 lg:hidden">
          <div className="max-h-[75vh] overflow-y-auto rounded-t-2xl border-t border-border-subtle bg-surface p-4 pb-20">
            <div className="mb-3 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setMobileSheet('none')}
                className="rounded-lg border border-border-subtle px-3 py-1 text-xs font-medium text-charcoal"
              >
                Done
              </button>
            </div>
            {mobileSheet === 'assets' ? (
              <StudioAssetLibrary />
            ) : (
              <StudioLayersPanel />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
