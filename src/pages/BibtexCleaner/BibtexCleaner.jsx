import { useEffect, useRef, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { clean } from '../../utils/bibtex/clean.js';
import { format } from '../../utils/bibtex/format.js';
import { parse } from '../../utils/bibtex/parse.js';
import BibtexOptions from './BibtexOptions.jsx';
import BibtexOutputPanel from './BibtexOutputPanel.jsx';
import BibtexReport from './BibtexReport.jsx';
import { BIBTEX_SAMPLE, DEFAULT_BIBTEX_OPTIONS, readBibFile } from './bibtexSample.js';

const btnBase = 'min-h-[44px] px-4 py-2 rounded-[6px] text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
const btnSecondary = `${btnBase} border border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-blue)]`;
const textareaClass = 'w-full min-w-0 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] p-3 text-sm font-mono text-[var(--color-ink)] leading-relaxed';

export default function BibtexCleaner() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [outputKey, setOutputKey] = useState(0);
  const [options, setOptions] = useState(DEFAULT_BIBTEX_OPTIONS);
  const [result, setResult] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);
  const fileInputRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const resetWithInput = (nextInput) => {
    setInput(nextInput);
    setOutput('');
    setOutputKey((k) => k + 1);
    setResult(null);
    setStatusMessage('');
    setIsError(false);
  };

  const handleClean = () => {
    if (!input.trim()) {
      setIsError(false);
      setStatusMessage('Paste your BibTeX above or open a .bib file.');
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsCleaning(true);
    setIsError(false);
    setStatusMessage('Cleaning...');

    timerRef.current = setTimeout(() => {
      try {
        const parsed = parse(input);
        const cleaned = clean(parsed.items, options);
        setOutput(format(cleaned.items));
        setOutputKey((k) => k + 1);
        setResult({ report: cleaned.report, warnings: [...parsed.warnings, ...cleaned.report.warnings] });
        setStatusMessage('');
      } catch {
        setIsError(true);
        setStatusMessage('Something went wrong. Your text was not changed.');
      } finally {
        setIsCleaning(false);
        timerRef.current = null;
      }
    }, 0);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    readBibFile(
      file,
      (text) => { setInput(text); setStatusMessage(''); setIsError(false); },
      (message) => { setIsError(true); setStatusMessage(message); }
    );
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageHeader
        title="BibTeX cleaner"
        description="Paste your .bib file to remove duplicates and empty fields and protect capital letters in titles. It runs in your browser and nothing is uploaded."
        tint="green"
      />
      <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="min-w-0 space-y-4">
            <label htmlFor="bibtex-input" className="block text-sm font-medium text-[var(--color-ink)]">
              Your BibTeX
            </label>
            <textarea
              id="bibtex-input"
              rows={16}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className={textareaClass}
            />
            <BibtexOptions options={options} onToggle={(k) => setOptions((p) => ({ ...p, [k]: !p[k] }))} />
            <div className="flex flex-wrap items-center gap-2.5">
              <button type="button" onClick={handleClean} disabled={isCleaning} className={`${btnBase} bg-[var(--color-blue)] hover:bg-[var(--color-blue-hover)] text-white`}>
                Clean it
              </button>
              <button type="button" onClick={() => resetWithInput(BIBTEX_SAMPLE)} className={btnSecondary}>
                Load example
              </button>
              <button type="button" onClick={() => resetWithInput('')} className={btnSecondary}>
                Clear
              </button>
              <input ref={fileInputRef} type="file" accept=".bib,.txt" tabIndex={-1} aria-hidden="true" onChange={handleFileChange} className="sr-only" />
              <button type="button" onClick={() => fileInputRef.current?.click()} className={btnSecondary}>
                Open a .bib file
              </button>
            </div>
            {statusMessage && (
              <p role={isError ? 'alert' : 'status'} aria-live="polite" className={`text-sm rounded-[6px] px-3.5 py-2.5 border ${isError ? 'border-[var(--color-coral-ink)] bg-[var(--color-coral-tint)] text-[var(--color-coral-ink)]' : 'border-[var(--color-line)] bg-[var(--color-surface)] text-[var(--color-ink)]'}`}>
                {statusMessage}
              </p>
            )}
          </div>

          <BibtexOutputPanel key={outputKey} output={output} textareaClass={textareaClass} btnSecondary={btnSecondary} />
        </div>

        <BibtexReport report={result?.report ?? null} warnings={result?.warnings ?? []} />

        <section className="border-t border-[var(--color-line)] pt-6 space-y-2 max-w-3xl">
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">What this tool does and does not do</h2>
          <p className="text-sm text-[var(--color-ink-soft)]">
            It removes exact duplicates and empty fields, wraps capital-sensitive words in braces and can tidy citation keys. It does not check that references are correct or complete, and it does not fix author names or journal titles. Always compile your document and read the bibliography before you submit.
          </p>
        </section>
      </main>
    </div>
  );
}
