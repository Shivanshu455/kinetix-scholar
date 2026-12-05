import { useEffect, useRef, useState } from 'react';
import { limitStatus } from '../../utils/textStats.js';

const QUICK_LIMITS = [150, 200, 250, 300];
const STATE_STYLES = {
  under: 'border-[var(--color-green-ink)] bg-[var(--color-green-tint)] text-[var(--color-green-ink)]',
  within: 'border-[var(--color-green-ink)] bg-[var(--color-green-tint)] text-[var(--color-green-ink)]',
  near: 'border-[var(--color-amber)] bg-[var(--color-amber-tint)] text-[var(--color-amber-ink)]',
  over: 'border-[var(--color-coral-ink)] bg-[var(--color-coral-tint)] text-[var(--color-coral-ink)]',
  below: 'border-[var(--color-coral-ink)] bg-[var(--color-coral-tint)] text-[var(--color-coral-ink)]',
};
const BAR_COLORS = {
  under: 'bg-[var(--color-green-ink)]',
  within: 'bg-[var(--color-green-ink)]',
  near: 'bg-[var(--color-amber)]',
  over: 'bg-[var(--color-coral-ink)]',
  below: 'bg-[var(--color-coral-ink)]',
};

function parsePositiveInt(val) {
  if (!/^\d+$/.test(val.trim())) return NaN;
  const num = Number.parseInt(val.trim(), 10);
  return num >= 1 && num <= 100000 ? num : NaN;
}

export default function WordLimitBox({ wordCount }) {
  const [mode, setMode] = useState('max');
  const [minText, setMinText] = useState('');
  const [maxText, setMaxText] = useState('');
  const maxNum = parsePositiveInt(maxText);
  const minNum = parsePositiveInt(minText);
  const status = limitStatus(wordCount, mode === 'max' ? { mode: 'max', max: maxNum } : { mode: 'range', min: minNum, max: maxNum });

  const [announced, setAnnounced] = useState(status);
  const prevStateRef = useRef(status.state);

  useEffect(() => {
    if (status.state !== prevStateRef.current) {
      prevStateRef.current = status.state;
      setAnnounced(status);
      return undefined;
    }
    const timer = setTimeout(() => setAnnounced(status), 800);
    return () => clearTimeout(timer);
  }, [status.state, status.message]);

  const pct = Number.isInteger(maxNum) && maxNum > 0 ? Math.min(100, Math.round((wordCount / maxNum) * 100)) : 0;

  return (
    <section aria-labelledby="limit-box-heading" className="rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] p-4 space-y-4">
      <h2 id="limit-box-heading" className="text-lg font-semibold text-[var(--color-ink)]">
        Check against a limit
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label htmlFor="limit-mode" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Mode</label>
          <select
            id="limit-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full min-h-[44px] rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] px-3 text-sm text-[var(--color-ink)]"
          >
            <option value="max">Maximum</option>
            <option value="range">Range</option>
          </select>
        </div>

        {mode === 'range' && (
          <div>
            <label htmlFor="limit-min" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Minimum words</label>
            <input
              id="limit-min"
              type="number"
              min={1}
              max={100000}
              step={1}
              value={minText}
              onChange={(e) => setMinText(e.target.value)}
              placeholder="e.g. 150"
              className="w-full min-h-[44px] rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] px-3 text-sm text-[var(--color-ink)]"
            />
          </div>
        )}

        <div>
          <label htmlFor="limit-max" className="block text-sm font-medium text-[var(--color-ink)] mb-1">Maximum words</label>
          <input
            id="limit-max"
            type="number"
            min={1}
            max={100000}
            step={1}
            value={maxText}
            onChange={(e) => setMaxText(e.target.value)}
            placeholder="e.g. 250"
            className="w-full min-h-[44px] rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] px-3 text-sm text-[var(--color-ink)]"
          />
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm text-[var(--color-ink-soft)]">Common limits. Check your journal or conference.</legend>
        <div className="flex flex-wrap gap-2">
          {QUICK_LIMITS.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setMaxText(String(val))}
              className="min-h-[44px] min-w-[44px] px-4 py-2 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-blue)] cursor-pointer"
            >
              {val}
            </button>
          ))}
        </div>
      </fieldset>

      {status.state !== 'none' && (
        <div className="space-y-2.5">
          <div
            role="progressbar"
            aria-label="Word limit progress"
            aria-valuenow={wordCount}
            aria-valuemin={0}
            aria-valuemax={maxNum}
            className="w-full h-3 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] overflow-hidden"
          >
            <div className={`h-full ${BAR_COLORS[status.state]}`} style={{ width: `${pct}%` }} />
          </div>
          <p aria-live="polite" className={`text-sm font-medium rounded-[6px] border px-3.5 py-2.5 ${STATE_STYLES[status.state]}`}>
            {announced.message || status.message}
          </p>
        </div>
      )}
    </section>
  );
}
