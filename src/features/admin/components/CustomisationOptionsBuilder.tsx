import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type {
  ProductCustomisationOption,
  ProductCustomisationOptionType,
} from '@/services/catalogueService';

interface CustomisationOptionsBuilderProps {
  options: ProductCustomisationOption[];
  onChange: (next: ProductCustomisationOption[]) => void;
}

export function CustomisationOptionsBuilder({
  options,
  onChange,
}: CustomisationOptionsBuilderProps) {
  const [choiceInputs, setChoiceInputs] = useState<Record<string, string>>({});

  const addOption = () => {
    const newOption: ProductCustomisationOption = {
      id: `opt_${crypto.randomUUID().slice(0, 8)}`,
      label: '',
      type: 'text',
      placeholder: '',
      required: false,
    };
    onChange([...options, newOption]);
  };

  const updateOption = (
    index: number,
    patch: Partial<ProductCustomisationOption>
  ) => {
    const next = options.map((opt, i) =>
      i === index ? { ...opt, ...patch } : opt
    );
    onChange(next);
  };

  const removeOption = (index: number) => {
    onChange(options.filter((_, i) => i !== index));
  };

  const moveOption = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= options.length) return;
    const next = [...options];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  const addChoice = (index: number, optId: string) => {
    const raw = (choiceInputs[optId] ?? '').trim();
    if (!raw) return;
    const existing = options[index].options ?? [];
    if (!existing.includes(raw)) {
      updateOption(index, { options: [...existing, raw] });
    }
    setChoiceInputs((prev) => ({ ...prev, [optId]: '' }));
  };

  const removeChoice = (index: number, choiceIndex: number) => {
    const existing = options[index].options ?? [];
    updateOption(index, {
      options: existing.filter((_, ci) => ci !== choiceIndex),
    });
  };

  return (
    <div className="space-y-3 rounded-lg border border-border-subtle bg-ivory-cream p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-charcoal">
            Customisation Options ({options.length})
          </p>
          <p className="text-[11px] text-muted">
            Configure product-specific fields shown to customers.
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={addOption}
          className="text-xs"
        >
          + Add Option
        </Button>
      </div>

      {options.length === 0 ? (
        <p className="text-xs text-muted">
          No customisation options configured for this product.
        </p>
      ) : (
        <div className="space-y-3">
          {options.map((opt, idx) => (
            <div
              key={opt.id}
              className="space-y-3 rounded-lg border border-border-subtle bg-surface p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-muted">
                  #{idx + 1} · {opt.id}
                </span>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveOption(idx, -1)}
                    className="rounded border border-border-subtle px-2 py-0.5 disabled:opacity-40"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    disabled={idx === options.length - 1}
                    onClick={() => moveOption(idx, 1)}
                    className="rounded border border-border-subtle px-2 py-0.5 disabled:opacity-40"
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    onClick={() => removeOption(idx)}
                    className="text-red-700 underline"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-medium text-charcoal">
                    Label *
                  </label>
                  <input
                    type="text"
                    value={opt.label}
                    onChange={(e) =>
                      updateOption(idx, { label: e.target.value })
                    }
                    placeholder="e.g. Ribbon Colour"
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-2.5 py-1.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-charcoal">
                    Field Type
                  </label>
                  <select
                    value={opt.type}
                    onChange={(e) => {
                      const nextType = e.target
                        .value as ProductCustomisationOptionType;
                      updateOption(idx, {
                        type: nextType,
                        options:
                          nextType === 'select' ? opt.options ?? [] : undefined,
                      });
                    }}
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-2.5 py-1.5 text-xs"
                  >
                    <option value="text">Text</option>
                    <option value="textarea">Textarea</option>
                    <option value="select">Select (Dropdown)</option>
                    <option value="number">Number</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-charcoal">
                    Placeholder
                  </label>
                  <input
                    type="text"
                    value={opt.placeholder ?? ''}
                    onChange={(e) =>
                      updateOption(idx, { placeholder: e.target.value })
                    }
                    placeholder="Optional hint"
                    className="mt-1 w-full rounded-lg border border-border-subtle bg-ivory-cream px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              {opt.type === 'select' && (
                <div className="space-y-2 border-t border-border-subtle pt-2">
                  <label className="block text-[11px] font-medium text-charcoal">
                    Choices *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={choiceInputs[opt.id] ?? ''}
                      onChange={(e) =>
                        setChoiceInputs((prev) => ({
                          ...prev,
                          [opt.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addChoice(idx, opt.id);
                        }
                      }}
                      placeholder="Add a choice..."
                      className="flex-1 rounded-lg border border-border-subtle bg-ivory-cream px-2.5 py-1.5 text-xs"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => addChoice(idx, opt.id)}
                      className="text-xs"
                    >
                      Add
                    </Button>
                  </div>
                  {(opt.options ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {(opt.options ?? []).map((choice, ci) => (
                        <span
                          key={`${choice}-${ci}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-dusty-rose/70 px-2.5 py-0.5 text-[11px] text-charcoal"
                        >
                          {choice}
                          <button
                            type="button"
                            onClick={() => removeChoice(idx, ci)}
                            className="font-bold text-muted hover:text-charcoal"
                            aria-label={`Remove ${choice}`}
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <label className="flex items-center gap-2 text-[11px] font-medium text-charcoal">
                <input
                  type="checkbox"
                  checked={Boolean(opt.required)}
                  onChange={(e) =>
                    updateOption(idx, { required: e.target.checked })
                  }
                />
                Required field
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
