import type { ProductCustomisationOption } from '@/services/catalogueService';

interface ProductCustomisationProps {
  options: ProductCustomisationOption[];
  values: Record<string, string>;
  errors?: Record<string, string>;
  onChange: (updated: Record<string, string>) => void;
}

export function ProductCustomisation({
  options,
  values,
  errors = {},
  onChange,
}: ProductCustomisationProps) {
  if (options.length === 0) {
    return null;
  }

  const updateField = (id: string, value: string) => {
    onChange({
      ...values,
      [id]: value,
    });
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3 py-2 text-sm text-charcoal placeholder:text-muted/60 focus:border-warm-taupe focus:outline-none';

  return (
    <div className="mt-8 rounded-2xl border border-border-subtle bg-surface p-5 sm:p-6">
      <h2 className="font-heading text-2xl font-medium text-charcoal">
        Personalise Your Keepsake
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        Configure your preferences below and we will include them in your
        enquiry.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {options.map((opt) => {
          const val = values[opt.id] ?? '';
          const fieldId = `custom-opt-${opt.id}`;
          const isWide = opt.type === 'textarea';

          return (
            <div key={opt.id} className={isWide ? 'sm:col-span-2' : ''}>
              <label
                htmlFor={fieldId}
                className="block text-xs font-medium text-charcoal"
              >
                {opt.label}
                {opt.required && <span className="ml-1 text-warm-taupe">*</span>}
              </label>

              {opt.type === 'select' ? (
                <select
                  id={fieldId}
                  required={opt.required}
                  aria-invalid={Boolean(errors[opt.id])}
                  value={val}
                  onChange={(e) => updateField(opt.id, e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select {opt.label}</option>
                  {(opt.options ?? []).map((choice) => (
                    <option key={choice} value={choice}>
                      {choice}
                    </option>
                  ))}
                </select>
              ) : opt.type === 'textarea' ? (
                <textarea
                  id={fieldId}
                  rows={3}
                  required={opt.required}
                  aria-invalid={Boolean(errors[opt.id])}
                  value={val}
                  onChange={(e) => updateField(opt.id, e.target.value)}
                  placeholder={opt.placeholder}
                  className={inputClass}
                />
              ) : (
                <input
                  id={fieldId}
                  type={opt.type === 'number' ? 'number' : 'text'}
                  required={opt.required}
                  aria-invalid={Boolean(errors[opt.id])}
                  value={val}
                  onChange={(e) => updateField(opt.id, e.target.value)}
                  placeholder={opt.placeholder}
                  className={inputClass}
                />
              )}

              {errors[opt.id] && (
                <p className="mt-1 text-xs text-red-700">{errors[opt.id]}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
