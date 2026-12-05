import { useState } from 'react';

export default function BibtexOutputPanel({ output, textareaClass, btnSecondary }) {
  const [copiedOutput, setCopiedOutput] = useState(false);

  const handleCopyOutput = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopiedOutput(true);
    } catch {
      setCopiedOutput(false);
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cleaned.bib';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-w-0 space-y-4">
      <label htmlFor="bibtex-output" className="block text-sm font-medium text-[var(--color-ink)]">
        Cleaned result
      </label>
      <textarea id="bibtex-output" readOnly rows={16} value={output} className={textareaClass} />
      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={handleCopyOutput} disabled={!output} className={btnSecondary}>
          Copy
        </button>
        <button type="button" onClick={handleDownload} disabled={!output} className={btnSecondary}>
          Download .bib
        </button>
        <span aria-live="polite" className="text-sm text-[var(--color-green-ink)]">
          {copiedOutput ? 'Copied' : ''}
        </span>
      </div>
    </div>
  );
}
