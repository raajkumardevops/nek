export interface SelectedFlowerInfo {
  id: string;
  name: string;
  description: string;
}

export interface FlowerInformationPanelProps {
  selected: SelectedFlowerInfo | null;
  onClose: () => void;
}

/**
 * Accessible flower detail panel for clicked/keyboard-selected 3D flowers.
 * Scaffolding only.
 */
export function FlowerInformationPanel({
  selected,
  onClose,
}: FlowerInformationPanelProps) {
  if (!selected) return null;

  return (
    <div
      role="region"
      aria-label={selected.name}
      className="rounded-xl border border-border-subtle bg-surface p-4 text-xs shadow-soft"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-heading text-lg font-medium text-charcoal">
          {selected.name}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-muted underline underline-offset-2 hover:text-charcoal"
        >
          Close
        </button>
      </div>
      <p className="mt-1 text-muted">{selected.description}</p>
    </div>
  );
}
