import { useEffect, useState } from 'react';

export default function LatexOutputPanel({ latex, btnSecondary }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [latex]);

  const handleCopy = async () => {
    if (!latex) return;
    try {
      await navigator.clipboard.writeText(latex);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (!latex) return;
    const blob = new Blob([latex], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'table.tex';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-w-0 space-y-3">
      <label htmlFor="latex-output" className="block text-base font-semibold text-[var(--color-ink)]">
        LaTeX code
      </label>
      <textarea
        id="latex-output"
        readOnly
        rows={12}
        value={latex}
        className="w-full min-w-0 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] p-3 text-sm font-mono text-[var(--color-ink)] leading-relaxed"
      />
      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={handleCopy} disabled={!latex} className={btnSecondary}>
          Copy
        </button>
        <button type="button" onClick={handleDownload} disabled={!latex} className={btnSecondary}>
          Download .tex
        </button>
        <span aria-live="polite" className="text-sm text-[var(--color-green-ink)]">
          {copied ? 'Copied' : ''}
        </span>
      </div>
    </div>
  );
}
