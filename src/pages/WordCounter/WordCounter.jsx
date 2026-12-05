import { useEffect, useState } from 'react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { countText } from '../../utils/textStats.js';
import WordLimitBox from './WordLimitBox.jsx';
import WordStatsPanel from './WordStatsPanel.jsx';

const MAX_CHARS = 1_000_000;
const EMPTY_COUNTS = { words: 0, charsWithSpaces: 0, charsNoSpaces: 0, sentences: 0, paragraphs: 0 };
const btnSecondary = 'min-h-[44px] px-4 py-2 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-blue)] cursor-pointer';

export default function WordCounter() {
  const [text, setText] = useState('');
  const [ignoreSymbolOnly, setIgnoreSymbolOnly] = useState(false);
  const [ignoreBracketCitations, setIgnoreBracketCitations] = useState(false);
  const [counts, setCounts] = useState(EMPTY_COUNTS);
  const [notice, setNotice] = useState('');

  const canPaste = typeof navigator !== 'undefined' && Boolean(navigator.clipboard?.readText);

  useEffect(() => {
    if (text === '') {
      setCounts(EMPTY_COUNTS);
      return undefined;
    }
    const timer = setTimeout(() => {
      setCounts(countText(text, { ignoreSymbolOnly, ignoreBracketCitations }));
    }, 150);
    return () => clearTimeout(timer);
  }, [text, ignoreSymbolOnly, ignoreBracketCitations]);

  const applyInputText = (rawText) => {
    if (rawText.length > MAX_CHARS) {
      setText(rawText.slice(0, MAX_CHARS));
      setNotice('The limit for this tool is 1 million characters.');
      return;
    }
    setText(rawText);
    setNotice('');
  };

  const handlePaste = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      applyInputText(clipText);
    } catch {
      setNotice('Your browser did not allow pasting. Paste with Ctrl+V instead.');
    }
  };

  const handleClear = () => {
    setText('');
    setNotice('');
    setCounts(EMPTY_COUNTS);
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageHeader
        title="Word and character counter"
        description="Paste your text to count words and characters and check it against a limit. It runs in your browser and nothing is uploaded."
        tint="green"
      />
      <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-8 space-y-6">
        <div className="space-y-3">
          <label htmlFor="word-counter-input" className="block text-sm font-medium text-[var(--color-ink)]">
            Your text
          </label>
          <textarea
            id="word-counter-input"
            rows={14}
            spellCheck={false}
            autoComplete="off"
            value={text}
            onChange={(e) => applyInputText(e.target.value)}
            className="w-full min-w-0 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] p-3.5 text-sm text-[var(--color-ink)] leading-relaxed"
          />
          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={handleClear} className={btnSecondary}>
              Clear
            </button>
            {canPaste && (
              <button type="button" onClick={handlePaste} className={btnSecondary}>
                Paste from clipboard
              </button>
            )}
          </div>
          {notice && (
            <p role="alert" className="text-sm rounded-[6px] border border-[var(--color-coral-ink)] bg-[var(--color-coral-tint)] text-[var(--color-coral-ink)] px-3.5 py-2.5">
              {notice}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-start gap-3">
            <div className="flex items-center min-h-[44px] -my-2">
              <input
                id="opt-ignore-symbol"
                type="checkbox"
                checked={ignoreSymbolOnly}
                onChange={(e) => setIgnoreSymbolOnly(e.target.checked)}
                className="h-5 w-5 rounded border-[var(--color-border-hover)] accent-[var(--color-blue)] cursor-pointer"
              />
            </div>
            <label htmlFor="opt-ignore-symbol" className="text-sm text-[var(--color-ink)] cursor-pointer py-1">
              Ignore items with no letters or digits (such as a lone dash)
            </label>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex items-center min-h-[44px] -my-2">
              <input
                id="opt-ignore-citations"
                type="checkbox"
                checked={ignoreBracketCitations}
                onChange={(e) => setIgnoreBracketCitations(e.target.checked)}
                className="h-5 w-5 rounded border-[var(--color-border-hover)] accent-[var(--color-blue)] cursor-pointer"
              />
            </div>
            <label htmlFor="opt-ignore-citations" className="text-sm text-[var(--color-ink)] cursor-pointer py-1">
              Ignore numbered citations such as [1] or [2, 3]
            </label>
          </div>
        </div>

        <WordStatsPanel counts={counts} />
        <WordLimitBox wordCount={counts.words} />
      </main>
    </div>
  );
}
