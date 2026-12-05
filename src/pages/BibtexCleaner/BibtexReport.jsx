import { useState } from 'react';

export default function BibtexReport({ report, warnings }) {
  const [copiedKeys, setCopiedKeys] = useState(false);

  if (!report) return null;

  const summaryText = `${report.entriesIn} entries in, ${report.entriesOut} entries out. ${report.duplicatesRemoved.length} duplicates removed. ${report.emptyFieldsRemoved} empty fields removed. ${report.fieldsProtected} titles protected.`;

  const handleCopyKeyList = async () => {
    const text = report.keyMap.map((item) => `${item.oldKey} -> ${item.newKey}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKeys(true);
    } catch {
      setCopiedKeys(false);
    }
  };

  return (
    <section aria-label="Cleaning report" className="space-y-6">
      <p
        role="status"
        aria-live="polite"
        className="text-sm font-medium text-[var(--color-ink)] rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-3"
      >
        {summaryText}
      </p>

      {report.duplicatesRemoved.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">Duplicates removed</h2>
          <div className="overflow-x-auto border border-[var(--color-line)] rounded-[6px] bg-[var(--color-surface)]">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-line)] text-[var(--color-ink-soft)]">
                  <th className="py-2.5 px-3 font-medium">Removed key</th>
                  <th className="py-2.5 px-3 font-medium">Kept key</th>
                  <th className="py-2.5 px-3 font-medium">Reason</th>
                </tr>
              </thead>
              <tbody>
                {report.duplicatesRemoved.map((dup, index) => (
                  <tr
                    key={`${dup.removedKey}-${dup.keptKey}-${index}`}
                    className="border-b last:border-b-0 border-[var(--color-line)]"
                  >
                    <td className="py-2.5 px-3 text-[var(--color-ink)]">{dup.removedKey}</td>
                    <td className="py-2.5 px-3 text-[var(--color-ink)]">{dup.keptKey}</td>
                    <td className="py-2.5 px-3 text-[var(--color-ink-soft)]">{dup.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {report.keyMap.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[var(--color-ink)]">Key changes</h2>
            <div className="flex items-center gap-3">
              <span aria-live="polite" className="text-sm text-[var(--color-green-ink)]">
                {copiedKeys ? 'Copied list' : ''}
              </span>
              <button
                type="button"
                onClick={handleCopyKeyList}
                className="min-h-[44px] px-4 py-2 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-blue)] cursor-pointer"
              >
                Copy list
              </button>
            </div>
          </div>
          <div className="overflow-x-auto border border-[var(--color-line)] rounded-[6px] bg-[var(--color-surface)]">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-line)] text-[var(--color-ink-soft)]">
                  <th className="py-2.5 px-3 font-medium">Old key</th>
                  <th className="py-2.5 px-3 font-medium">New key</th>
                </tr>
              </thead>
              <tbody>
                {report.keyMap.map((entry, index) => (
                  <tr
                    key={`${entry.oldKey}-${entry.newKey}-${index}`}
                    className="border-b last:border-b-0 border-[var(--color-line)]"
                  >
                    <td className="py-2.5 px-3 text-[var(--color-ink)]">{entry.oldKey}</td>
                    <td className="py-2.5 px-3 text-[var(--color-ink)]">{entry.newKey}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="space-y-2 rounded-[6px] border border-[var(--color-amber)] bg-[var(--color-amber-tint)] p-4">
          <h2 className="text-lg font-semibold text-[var(--color-amber-ink)]">Warnings</h2>
          <p className="text-sm text-[var(--color-amber-ink)]">
            Entries that could not be read were left unchanged in the output.
          </p>
          <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--color-amber-ink)]">
            {warnings.map((warning, index) => (
              <li key={`${warning.line ?? 'noline'}-${index}`}>
                {warning.line ? `Line ${warning.line}: ${warning.message}` : warning.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
