import { columnIsNumeric } from '../../utils/csvLatex/numbers.js';

const selectClass = 'w-full min-h-[44px] rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] px-3 text-sm text-[var(--color-ink)] disabled:opacity-50 disabled:cursor-not-allowed';

export default function ColumnSettingsPanel({ rows, hasHeader, align, best, onAlignChange, onBestChange }) {
  if (!rows || rows.length === 0) return null;

  const numCols = rows[0].length;
  const header = hasHeader ? rows[0] : null;
  const bodyRows = hasHeader ? rows.slice(1) : rows;

  const cols = Array.from({ length: numCols }, (_, c) => {
    const rawName = header?.[c]?.trim();
    const name = rawName || `Column ${c + 1}`;
    const isNum = columnIsNumeric(bodyRows.map((r) => r[c]));
    return {
      index: c,
      name,
      isNum,
      alignVal: align[c] || 'auto',
      bestVal: isNum ? (best[c] || 'none') : 'none',
    };
  });

  return (
    <section aria-labelledby="col-settings-heading" className="rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] p-4 space-y-3">
      <h2 id="col-settings-heading" className="text-base font-semibold text-[var(--color-ink)]">Per-column settings</h2>

      <div className="sm:hidden space-y-3">
        {cols.map((col) => (
          <div key={col.index} className="rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] p-3 space-y-2.5">
            <p className="text-sm font-medium text-[var(--color-ink)]">{col.name}</p>
            <div>
              <label htmlFor={`m-align-${col.index}`} className="block text-xs text-[var(--color-ink-soft)] mb-1">Alignment</label>
              <select id={`m-align-${col.index}`} value={col.alignVal} onChange={(e) => onAlignChange(col.index, e.target.value)} className={selectClass}>
                <option value="auto">Auto</option>
                <option value="l">Left</option>
                <option value="c">Centre</option>
                <option value="r">Right</option>
              </select>
            </div>
            <div>
              <label htmlFor={`m-best-${col.index}`} className="block text-xs text-[var(--color-ink-soft)] mb-1">Bold the best value</label>
              <select
                id={`m-best-${col.index}`}
                value={col.bestVal}
                disabled={!col.isNum}
                title={col.isNum ? undefined : 'Only for numeric columns'}
                onChange={(e) => onBestChange(col.index, e.target.value)}
                className={selectClass}
              >
                <option value="none">None</option>
                <option value="max">Highest</option>
                <option value="min">Lowest</option>
              </select>
              {!col.isNum && <p className="mt-1 text-xs text-[var(--color-ink-soft)]">Only for numeric columns</p>}
            </div>
          </div>
        ))}
      </div>

      <div className="hidden sm:block">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-[var(--color-line)] text-[var(--color-ink-soft)]">
              <th className="py-2 pr-3 font-medium">Column</th>
              <th className="py-2 px-3 font-medium">Alignment</th>
              <th className="py-2 pl-3 font-medium">Bold the best value</th>
            </tr>
          </thead>
          <tbody>
            {cols.map((col) => (
              <tr key={col.index} className="border-b last:border-b-0 border-[var(--color-line)]">
                <td className="py-2 pr-3 font-medium text-[var(--color-ink)]">{col.name}</td>
                <td className="py-2 px-3">
                  <select aria-label={`Alignment for ${col.name}`} value={col.alignVal} onChange={(e) => onAlignChange(col.index, e.target.value)} className={selectClass}>
                    <option value="auto">Auto</option>
                    <option value="l">Left</option>
                    <option value="c">Centre</option>
                    <option value="r">Right</option>
                  </select>
                </td>
                <td className="py-2 pl-3">
                  <select
                    aria-label={`Bold the best value for ${col.name}`}
                    value={col.bestVal}
                    disabled={!col.isNum}
                    title={col.isNum ? undefined : 'Only for numeric columns'}
                    onChange={(e) => onBestChange(col.index, e.target.value)}
                    className={selectClass}
                  >
                    <option value="none">None</option>
                    <option value="max">Highest</option>
                    <option value="min">Lowest</option>
                  </select>
                  {!col.isNum && <span className="block mt-1 text-xs text-[var(--color-ink-soft)]">Only for numeric columns</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
