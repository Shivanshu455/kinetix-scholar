import { useEffect, useRef, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { generateLatex } from '../../utils/csvLatex/generate.js';
import { parseCsv } from '../../utils/csvLatex/parseCsv.js';
import ColumnSettingsPanel from './ColumnSettingsPanel.jsx';
import CsvOptionsPanel from './CsvOptionsPanel.jsx';
import CsvPreviewPanel from './CsvPreviewPanel.jsx';
import { CSV_SAMPLE, DEFAULT_CSV_OPTIONS, readCsvFile } from './csvToLatexSample.js';
import LatexOutputPanel from './LatexOutputPanel.jsx';

const btnSecondary = 'min-h-[44px] px-4 py-2 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-blue)] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export default function CsvToLatex() {
  const [input, setInput] = useState('');
  const [options, setOptions] = useState(DEFAULT_CSV_OPTIONS);
  const [colAlign, setColAlign] = useState([]);
  const [colBest, setColBest] = useState([]);
  const [parsed, setParsed] = useState({ rows: [], delimiter: ',', warnings: [] });
  const [generated, setGenerated] = useState({ latex: '', warnings: [], preview: null });
  const [errorMessage, setErrorMessage] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!input.trim()) {
      setParsed({ rows: [], delimiter: ',', warnings: [] });
      setGenerated({ latex: '', warnings: [], preview: null });
      setIsUpdating(false);
      return undefined;
    }
    setIsUpdating(true);
    const timer = setTimeout(() => {
      try {
        const delimArg = options.delimiter === 'auto' ? undefined : options.delimiter;
        const p = parseCsv(input, delimArg);
        const g = generateLatex(p.rows, { ...options, align: colAlign, best: colBest, parseWarnings: p.warnings });
        setParsed(p);
        setGenerated(g);
        setErrorMessage('');
      } catch {
        setErrorMessage('Something went wrong. Your text was not changed.');
      } finally {
        setIsUpdating(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [input, options, colAlign, colBest]);

  const resetTable = (nextText) => {
    setInput(nextText);
    setColAlign([]);
    setColBest([]);
    setErrorMessage('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    readCsvFile(file, (text) => resetTable(text), (msg) => setErrorMessage(msg));
  };

  const updateArray = (setter, index, value) => setter((prev) => { const n = [...prev]; n[index] = value; return n; });
  const hasOutput = Boolean(input.trim() && generated.latex && generated.preview);

  return (
    <div className="flex-1 flex flex-col">
      <PageHeader
        title="CSV to LaTeX table"
        description="Paste a table from Excel or a CSV file and get LaTeX code for your paper. It runs in your browser and nothing is uploaded."
        tint="green"
      />
      <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-8 space-y-6">
        <div className="space-y-2.5">
          <label htmlFor="csv-input" className="block text-sm font-medium text-[var(--color-ink)]">Your table</label>
          <p className="text-xs text-[var(--color-ink-soft)]">Copy cells in Excel or Google Sheets and paste them here.</p>
          <textarea
            id="csv-input"
            rows={10}
            spellCheck={false}
            autoComplete="off"
            value={input}
            onChange={(e) => { setInput(e.target.value); setErrorMessage(''); }}
            className="w-full min-w-0 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] p-3 text-sm font-mono text-[var(--color-ink)] leading-relaxed"
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={() => resetTable(CSV_SAMPLE)} className={btnSecondary}>Load example</button>
            <button type="button" onClick={() => resetTable('')} className={btnSecondary}>Clear</button>
            <input ref={fileInputRef} type="file" accept=".csv,.tsv,.txt" tabIndex={-1} aria-hidden="true" onChange={handleFileChange} className="sr-only" />
            <button type="button" onClick={() => fileInputRef.current?.click()} className={btnSecondary}>Open a CSV file</button>
            {isUpdating && <span aria-live="polite" className="text-sm text-[var(--color-ink-soft)]">Updating...</span>}
          </div>
          {errorMessage && (
            <p role="alert" className="text-sm rounded-[6px] border border-[var(--color-coral-ink)] bg-[var(--color-coral-tint)] text-[var(--color-coral-ink)] px-3.5 py-2.5">
              {errorMessage}
            </p>
          )}
          {!input.trim() && !errorMessage && (
            <p className="text-sm text-[var(--color-ink-soft)]">Paste a table above or open a CSV file.</p>
          )}
        </div>

        <CsvOptionsPanel options={options} onChange={setOptions} detectedDelimiter={input.trim() ? parsed.delimiter : ''} />

        {input.trim() && parsed.rows.length > 0 && (
          <ColumnSettingsPanel
            rows={parsed.rows}
            hasHeader={options.hasHeader}
            align={colAlign}
            best={colBest}
            onAlignChange={(idx, val) => updateArray(setColAlign, idx, val)}
            onBestChange={(idx, val) => updateArray(setColBest, idx, val)}
          />
        )}

        {hasOutput && generated.warnings.length > 0 && (
          <section aria-labelledby="csv-notes-heading" className="rounded-[6px] border border-[var(--color-amber)] bg-[var(--color-amber-tint)] p-4 space-y-2">
            <h2 id="csv-notes-heading" className="text-base font-semibold text-[var(--color-amber-ink)]">Notes</h2>
            <ul className="list-disc pl-5 space-y-1 text-sm text-[var(--color-amber-ink)]">
              {generated.warnings.map((w, i) => <li key={i}>{w.message}</li>)}
            </ul>
          </section>
        )}

        {hasOutput && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <CsvPreviewPanel preview={generated.preview} />
            <LatexOutputPanel latex={generated.latex} btnSecondary={btnSecondary} />
          </div>
        )}

        <section className="border-t border-[var(--color-line)] pt-6 space-y-2 max-w-3xl">
          <h2 className="text-lg font-semibold text-[var(--color-ink)]">What this tool does and does not do</h2>
          <p className="text-sm text-[var(--color-ink-soft)]">
            It turns the cells you paste into a LaTeX table, escapes special characters and can bold the best value in each numeric column. It does not check your numbers, and it does not fix mistakes in your data. Compile the result and read the table before you submit. Programs count and round numbers in slightly different ways, so check the values that matter.
          </p>
        </section>
      </main>
    </div>
  );
}
