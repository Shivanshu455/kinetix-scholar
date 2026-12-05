const ALIGN_CLASSES = {
  l: 'text-left',
  c: 'text-center',
  r: 'text-right',
};

const MAX_PREVIEW_ROWS = 200;

export default function CsvPreviewPanel({ preview }) {
  if (!preview) return null;

  const totalRows = preview.rows.length;
  const visibleRows = totalRows > MAX_PREVIEW_ROWS ? preview.rows.slice(0, MAX_PREVIEW_ROWS) : preview.rows;
  const alignClasses = preview.align.map((a) => ALIGN_CLASSES[a] || 'text-left');

  return (
    <div className="min-w-0 space-y-3">
      <h2 className="text-base font-semibold text-[var(--color-ink)]">Preview</h2>
      <div className="max-w-full overflow-x-auto rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)]">
        <table className="w-full text-sm border-collapse">
          {preview.header && (
            <thead>
              <tr className="border-b-2 border-[var(--color-ink)]">
                {preview.header.map((cell, c) => (
                  <th key={c} className={`py-2.5 px-3 font-semibold text-[var(--color-ink)] ${alignClasses[c]}`}>
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {visibleRows.map((row, r) => (
              <tr key={r} className="border-b last:border-b-0 border-[var(--color-line)]">
                {row.map((cell, c) => (
                  <td
                    key={c}
                    className={`py-2 px-3 text-[var(--color-ink)] ${alignClasses[c]} ${cell.bold ? 'font-bold' : ''}`}
                  >
                    {cell.text}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalRows > MAX_PREVIEW_ROWS && (
        <p className="text-sm text-[var(--color-ink-soft)]">
          Showing the first 200 of {totalRows} rows. The LaTeX code contains all rows.
        </p>
      )}
    </div>
  );
}
