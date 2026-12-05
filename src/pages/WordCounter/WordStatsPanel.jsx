export default function WordStatsPanel({ counts }) {
  const items = [
    { id: 'stat-words', label: 'Words', value: counts.words },
    { id: 'stat-chars-with', label: 'Characters (with spaces)', value: counts.charsWithSpaces },
    { id: 'stat-chars-no', label: 'Characters (no spaces)', value: counts.charsNoSpaces },
    { id: 'stat-sentences', label: 'Sentences (approx.)', value: counts.sentences },
    { id: 'stat-paragraphs', label: 'Paragraphs', value: counts.paragraphs },
  ];

  return (
    <section aria-label="Text counts" className="space-y-4">
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-[6px] border border-[var(--color-line)] bg-[var(--color-surface)] px-3.5 py-3 min-w-0"
          >
            <dt className="text-xs font-medium text-[var(--color-ink-soft)]">{item.label}</dt>
            <dd className="mt-1 text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
              {item.value.toLocaleString()}
            </dd>
          </div>
        ))}
      </dl>

      <p className="text-sm text-[var(--color-ink-soft)]">
        Programs count slightly differently, for example in how they treat hyphens, symbols and citations. Leave a small margin below your limit and check the count in the submission system.
      </p>
    </section>
  );
}
