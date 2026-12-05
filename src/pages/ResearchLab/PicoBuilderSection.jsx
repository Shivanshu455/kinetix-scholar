import React, { useState, useMemo } from 'react';
import { ExternalLink } from 'lucide-react';

export default function PicoBuilderSection() {
  const [mode, setMode] = useState('topic'); // 'topic' | 'pico'
  const [concept1, setConcept1] = useState('deep learning OR transformer models');
  const [concept2, setConcept2] = useState('intrusion detection OR zero-day attack');
  const [concept3, setConcept3] = useState('false positive rate OR latency');
  const [excludeTerms, setExcludeTerms] = useState('survey, review');
  const [yearStart, setYearStart] = useState('2022');
  const [copiedQueryType, setCopiedQueryType] = useState('');

  const labels =
    mode === 'pico'
      ? {
          first: 'Population',
          second: 'Intervention',
          third: 'Outcome',
          exclude: 'Exclude terms'
        }
      : {
          first: 'Concept 1',
          second: 'Concept 2',
          third: 'Concept 3 (optional)',
          exclude: 'Exclude terms'
        };

  const synthesizedQueries = useMemo(() => {
    const parseTerms = (raw) =>
      raw
        .split(/,|\bOR\b/i)
        .map((s) => s.trim().replace(/^"+|"+$/g, '').trim())
        .filter(Boolean);

    const quotePhrase = (term) => (/\s/.test(term) ? `"${term}"` : term);

    const t1 = parseTerms(concept1);
    const t2 = parseTerms(concept2);
    const t3 = parseTerms(concept3);
    const ex = parseTerms(excludeTerms);

    const q1 = t1.map(quotePhrase);
    const q2 = t2.map(quotePhrase);
    const q3 = t3.map(quotePhrase);
    const qEx = ex.map(quotePhrase);

    const b1 = q1.length ? `(${q1.join(' OR ')})` : '';
    const b2 = q2.length ? `(${q2.join(' OR ')})` : '';
    const b3 = q3.length ? `(${q3.join(' OR ')})` : '';
    const coreAnd = [b1, b2, b3].filter(Boolean).join(' AND ');
    const exBoolean = qEx.length && coreAnd ? ` AND NOT (${qEx.join(' OR ')})` : '';

    const trimmedYear = String(yearStart || '').trim();
    const hasYear = /^\d{4}$/.test(trimmedYear);
    const startYearNum = hasYear ? Number(trimmedYear) : null;
    const currentYear = new Date().getFullYear();

    const makePubmedBlock = (terms) =>
      terms.length ? `(${terms.map((t) => `("${t}"[Title/Abstract])`).join(' OR ')})` : '';

    const pubmedCore = [makePubmedBlock(t1), makePubmedBlock(t2), makePubmedBlock(t3)]
      .filter(Boolean)
      .join(' AND ');
    const pubmedExclude =
      ex.length && pubmedCore ? ` NOT ${makePubmedBlock(ex)}` : '';
    const pubmedYear =
      hasYear && pubmedCore
        ? ` AND ("${trimmedYear}"[Date - Publication] : "3000"[Date - Publication])`
        : '';
    const pubmed = pubmedCore ? `${pubmedCore}${pubmedExclude}${pubmedYear}` : '';

    const scopus = coreAnd
      ? `TITLE-ABS-KEY ( ${coreAnd}${exBoolean} )${
          hasYear ? ` AND PUBYEAR > ${startYearNum - 1}` : ''
        }`
      : '';

    const wos = coreAnd
      ? `TS=(${coreAnd}${exBoolean})${
          hasYear ? ` AND PY=(${trimmedYear}-${currentYear})` : ''
        }`
      : '';

    const plainQuery = [...q1, ...q2, ...q3].join(' ').trim();
    const encodedPlain = encodeURIComponent(plainQuery);

    const scholarUrl = hasYear
      ? `https://scholar.google.com/scholar?as_ylo=${trimmedYear}&q=${encodedPlain}`
      : `https://scholar.google.com/scholar?q=${encodedPlain}`;

    const semanticUrl = hasYear
      ? `https://www.semanticscholar.org/search?year%5B0%5D=${trimmedYear}&year%5B1%5D=${currentYear}&q=${encodedPlain}`
      : `https://www.semanticscholar.org/search?q=${encodedPlain}`;

    return {
      pubmed,
      scopus,
      wos,
      plainQuery,
      scholarUrl,
      semanticUrl
    };
  }, [concept1, concept2, concept3, excludeTerms, yearStart]);

  return (
    <section id="search-string-builder" className="scroll-mt-20 space-y-5">
      <div>
        <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-ink)]">
          Search string builder
        </h2>
        <p className="text-sm text-[var(--color-ink-soft)] mt-1">
          Format Boolean search strings for PubMed, Scopus, and Web of Science, or launch a plain keyword search.
        </p>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-line)] rounded-[6px] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div role="group" aria-label="Input label mode" className="inline-flex rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)] p-1">
            <button
              type="button"
              onClick={() => setMode('topic')}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-medium cursor-pointer min-h-[36px] ${
                mode === 'topic'
                  ? 'bg-[var(--color-navy)] text-white'
                  : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
              }`}
            >
              Topic concepts
            </button>
            <button
              type="button"
              onClick={() => setMode('pico')}
              className={`px-3 py-1.5 rounded-[4px] text-xs font-medium cursor-pointer min-h-[36px] ${
                mode === 'pico'
                  ? 'bg-[var(--color-navy)] text-white'
                  : 'text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]'
              }`}
            >
              PICO (health research)
            </button>
          </div>

          <div>
            <label htmlFor="builder-c1" className="block text-xs font-medium text-[var(--color-ink)] mb-1">
              {labels.first}
            </label>
            <input
              id="builder-c1"
              type="text"
              value={concept1}
              onChange={(e) => setConcept1(e.target.value)}
              className="w-full px-3.5 py-2 rounded-[6px] text-xs font-mono border border-[var(--color-line)] bg-white text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-blue)]"
            />
          </div>

          <div>
            <label htmlFor="builder-c2" className="block text-xs font-medium text-[var(--color-ink)] mb-1">
              {labels.second}
            </label>
            <input
              id="builder-c2"
              type="text"
              value={concept2}
              onChange={(e) => setConcept2(e.target.value)}
              className="w-full px-3.5 py-2 rounded-[6px] text-xs font-mono border border-[var(--color-line)] bg-white text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-blue)]"
            />
          </div>

          <div>
            <label htmlFor="builder-c3" className="block text-xs font-medium text-[var(--color-ink)] mb-1">
              {labels.third}
            </label>
            <input
              id="builder-c3"
              type="text"
              value={concept3}
              onChange={(e) => setConcept3(e.target.value)}
              className="w-full px-3.5 py-2 rounded-[6px] text-xs font-mono border border-[var(--color-line)] bg-white text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-blue)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="builder-exclude" className="block text-xs font-medium text-[var(--color-ink)] mb-1">
                {labels.exclude}
              </label>
              <input
                id="builder-exclude"
                type="text"
                value={excludeTerms}
                onChange={(e) => setExcludeTerms(e.target.value)}
                className="w-full px-3.5 py-2 rounded-[6px] text-xs font-mono border border-[var(--color-line)] bg-white text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-blue)]"
              />
            </div>

            <div>
              <label htmlFor="builder-year" className="block text-xs font-medium text-[var(--color-ink)] mb-1">
                Published from year
              </label>
              <input
                id="builder-year"
                type="number"
                min="1900"
                max="2100"
                placeholder="Optional"
                value={yearStart}
                onChange={(e) => setYearStart(e.target.value)}
                className="w-full px-3.5 py-2 rounded-[6px] text-xs font-mono border border-[var(--color-line)] bg-white text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-blue)]"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-2">
            <a
              href={synthesizedQueries.scholarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] text-xs font-medium bg-[var(--color-blue)] hover:bg-[var(--color-blue-hover)] text-white min-h-[44px]"
            >
              <span>Search on Google Scholar</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href={synthesizedQueries.semanticUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white hover:bg-[var(--color-page)] text-[var(--color-ink)] min-h-[44px]"
            >
              <span>Search on Semantic Scholar</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {[
            { id: 'pubmed', title: 'PubMed', code: synthesizedQueries.pubmed },
            { id: 'scopus', title: 'Scopus', code: synthesizedQueries.scopus },
            { id: 'wos', title: 'Web of Science', code: synthesizedQueries.wos }
          ].map((db) => (
            <div
              key={db.id}
              className="p-4 rounded-[6px] border border-[var(--color-line)] bg-[var(--color-page)]"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-[var(--color-ink)]">{db.title}</span>
                <button
                  type="button"
                  disabled={!db.code}
                  onClick={() => {
                    if (!db.code) return;
                    try {
                      navigator.clipboard.writeText(db.code);
                      setCopiedQueryType(db.id);
                      setTimeout(() => setCopiedQueryType(''), 2000);
                    } catch {
                      // Ignore clipboard errors
                    }
                  }}
                  className="px-3 py-1 rounded-[4px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink)] hover:border-[#b8b5ad] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[32px]"
                >
                  {copiedQueryType === db.id ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="text-xs font-mono text-[var(--color-ink)] whitespace-pre-wrap break-words leading-relaxed">
                {db.code || 'Enter terms on the left to generate a search string.'}
              </pre>
            </div>
          ))}

          <p className="text-xs text-[var(--color-ink-soft)] pt-1 leading-relaxed">
            Check each database's search syntax before relying on a string. Field codes and wildcards differ between databases.
          </p>
        </div>
      </div>
    </section>
  );
}
