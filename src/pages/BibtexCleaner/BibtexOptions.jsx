import { BIBTEX_OPTION_LIST } from './bibtexSample.js';

export default function BibtexOptions({ options, onToggle }) {
  return (
    <fieldset className="space-y-3 border border-[var(--color-line)] rounded-[6px] bg-[var(--color-surface)] p-4">
      <legend className="px-1 text-sm font-medium text-[var(--color-ink)]">
        Cleaning options
      </legend>

      <div className="space-y-2.5">
        {BIBTEX_OPTION_LIST.map((opt) => {
          const inputId = `bibtex-opt-${opt.key}`;
          return (
            <div key={opt.key} className="flex items-start gap-3">
              <div className="flex items-center min-h-[44px] -my-2">
                <input
                  id={inputId}
                  type="checkbox"
                  checked={options[opt.key]}
                  onChange={() => onToggle(opt.key)}
                  className="h-5 w-5 rounded border-[var(--color-border-hover)] text-[var(--color-blue)] accent-[var(--color-blue)] cursor-pointer"
                />
              </div>
              <label htmlFor={inputId} className="cursor-pointer select-none">
                <span className="block text-sm font-medium text-[var(--color-ink)]">
                  {opt.label}
                </span>
                <span className="block text-sm text-[var(--color-ink-soft)]">
                  {opt.description}
                </span>
              </label>
            </div>
          );
        })}
      </div>

      {options.renameKeys && (
        <p
          role="note"
          className="text-sm rounded-[6px] border border-[var(--color-amber)] bg-[var(--color-amber-tint)] text-[var(--color-amber-ink)] px-3.5 py-2.5"
        >
          Renaming keys breaks existing \cite commands in your paper. If you turn this on, use the key list below to update your .tex file.
        </p>
      )}
    </fieldset>
  );
}
