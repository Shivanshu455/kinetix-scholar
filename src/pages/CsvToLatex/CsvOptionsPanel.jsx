import { DELIMITER_LABELS, sanitizeLabelPreview } from './csvToLatexSample.js';

const fieldClass = 'w-full min-h-[44px] rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] px-3 text-sm text-[var(--color-ink)]';
const CHECKBOXES = [
  { key: 'hasHeader', label: 'First row is a header' },
  { key: 'centering', label: 'Centre the table' },
  { key: 'escape', label: 'Escape special LaTeX characters', help: 'Turn off only if your cells already contain LaTeX.' },
  { key: 'minusSign', label: 'Use proper minus signs' },
  { key: 'boldHeader', label: 'Bold the header' },
];

export default function CsvOptionsPanel({ options, onChange, detectedDelimiter }) {
  const sanitizedLabel = sanitizeLabelPreview(options.label);
  const labelDiffers = options.label !== '' && sanitizedLabel !== options.label;
  const set = (key, value) => onChange({ ...options, [key]: value });

  return (
    <section aria-labelledby="csv-options-heading" className="rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] p-4 space-y-5">
      <h2 id="csv-options-heading" className="text-base font-semibold text-[var(--color-ink)]">Table options</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label htmlFor="csv-delim" className="block text-sm font-medium text-[var(--color-ink)] mb-1">
            Separator{options.delimiter === 'auto' && detectedDelimiter ? ` (Detected: ${DELIMITER_LABELS[detectedDelimiter] || detectedDelimiter})` : ''}
          </label>
          <select id="csv-delim" value={options.delimiter} onChange={(e) => set('delimiter', e.target.value)} className={fieldClass}>
            <option value="auto">Auto-detect</option>
            <option value=",">Comma</option>
            <option value={'\t'}>Tab</option>
            <option value=";">Semicolon</option>
          </select>
        </div>

        <div>
          <label htmlFor="csv-style" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Table style</label>
          <select id="csv-style" value={options.style} onChange={(e) => set('style', e.target.value)} className={fieldClass}>
            <option value="booktabs">Professional (booktabs)</option>
            <option value="hline">Horizontal lines (hline)</option>
            <option value="plain">No lines (plain)</option>
          </select>
          {options.style === 'booktabs' && (
            <p className="mt-1 text-xs text-[var(--color-ink-soft)]">Add \usepackage&#123;booktabs&#125; to your preamble.</p>
          )}
        </div>

        <div>
          <label htmlFor="csv-pos" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Position</label>
          <select id="csv-pos" value={options.placement} onChange={(e) => set('placement', e.target.value)} className={fieldClass}>
            <option value="htbp">htbp</option>
            <option value="t">t</option>
            <option value="b">b</option>
            <option value="h">h</option>
            <option value="H">H</option>
          </select>
          {options.placement === 'H' && (
            <p className="mt-1 text-xs text-[var(--color-ink-soft)]">H needs \usepackage&#123;float&#125;</p>
          )}
        </div>

        <div>
          <label htmlFor="csv-decimals" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Round numbers to</label>
          <select
            id="csv-decimals"
            value={options.decimals === null ? '' : String(options.decimals)}
            onChange={(e) => set('decimals', e.target.value === '' ? null : Number(e.target.value))}
            className={fieldClass}
          >
            <option value="">Off</option>
            {[0, 1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={String(n)}>{n} decimals</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="csv-wide" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Wide tables</label>
          <select id="csv-wide" value={options.wide} onChange={(e) => set('wide', e.target.value)} className={fieldClass}>
            <option value="none">Normal</option>
            <option value="resizebox">Scale to page width (resizebox)</option>
            <option value="tablestar">Span two columns (table*)</option>
          </select>
        </div>

        <div>
          <label htmlFor="csv-empty" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Empty cells show</label>
          <select id="csv-empty" value={options.emptyCell} onChange={(e) => set('emptyCell', e.target.value)} className={fieldClass}>
            <option value="">Blank</option>
            <option value="--">--</option>
          </select>
        </div>

        <div>
          <label htmlFor="csv-caption" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Caption</label>
          <input id="csv-caption" type="text" value={options.caption} onChange={(e) => set('caption', e.target.value)} className={fieldClass} />
        </div>

        <div>
          <label htmlFor="csv-label" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Label</label>
          <input id="csv-label" type="text" value={options.label} onChange={(e) => set('label', e.target.value)} className={fieldClass} />
          {labelDiffers && (
            <p className="mt-1 text-xs text-[var(--color-ink-soft)]">Sanitized label: {sanitizedLabel || '(empty)'}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
        {CHECKBOXES.map((item) => (
          <div key={item.key} className="flex items-start gap-3">
            <div className="flex items-center min-h-[44px] -my-2">
              <input
                id={`csv-chk-${item.key}`}
                type="checkbox"
                checked={options[item.key]}
                onChange={(e) => set(item.key, e.target.checked)}
                className="h-5 w-5 rounded border-[var(--color-border-hover)] accent-[var(--color-blue)] cursor-pointer"
              />
            </div>
            <label htmlFor={`csv-chk-${item.key}`} className="cursor-pointer py-1">
              <span className="block text-sm text-[var(--color-ink)]">{item.label}</span>
              {item.help && <span className="block text-xs text-[var(--color-ink-soft)]">{item.help}</span>}
            </label>
          </div>
        ))}
      </div>
    </section>
  );
}
