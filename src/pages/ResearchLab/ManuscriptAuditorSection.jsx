import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Square } from 'lucide-react';
import { MANUSCRIPT_AUDIT_ITEMS } from '../../data/audit.js';

export default function ManuscriptAuditorSection({
  checkedAuditIds = [],
  onToggleAuditItem,
  onClearAudit
}) {
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  const validCheckedIds = useMemo(() => {
    const validSet = new Set(MANUSCRIPT_AUDIT_ITEMS.map((item) => item.id));
    return checkedAuditIds.filter((id) => validSet.has(id));
  }, [checkedAuditIds]);

  const validCheckedSet = useMemo(() => new Set(validCheckedIds), [validCheckedIds]);

  const progressPct = Math.round(
    (validCheckedIds.length / MANUSCRIPT_AUDIT_ITEMS.length) * 100
  );

  const handleCopyChecklist = () => {
    const text = MANUSCRIPT_AUDIT_ITEMS.map((item) => {
      const mark = validCheckedSet.has(item.id) ? '[x]' : '[ ]';
      return `${mark} ${item.category}: ${item.label}`;
    }).join('\n');

    try {
      navigator.clipboard.writeText(text);
      setCopiedChecklist(true);
      setTimeout(() => setCopiedChecklist(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <section id="pre-submission-checklist" className="scroll-mt-20 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Pre-submission checklist
          </h2>
          <p className="text-sm text-[var(--color-ink-soft)] mt-1">
            {progressPct}% ({validCheckedIds.length}/{MANUSCRIPT_AUDIT_ITEMS.length} checked)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyChecklist}
            className="px-3.5 py-2 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink)] hover:border-[#b8b5ad] cursor-pointer min-h-[44px]"
          >
            {copiedChecklist ? 'Copied checklist' : 'Copy checklist'}
          </button>
          <button
            type="button"
            onClick={onClearAudit}
            disabled={validCheckedIds.length === 0}
            className="px-3.5 py-2 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] hover:border-[#b8b5ad] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {MANUSCRIPT_AUDIT_ITEMS.map((item) => {
          const isChecked = validCheckedSet.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleAuditItem(item.id)}
              aria-pressed={isChecked}
              className={`p-4 rounded-[6px] border text-left flex items-start gap-3 cursor-pointer transition-colors ${
                isChecked
                  ? 'bg-[var(--color-green-tint)] border-[var(--color-green-ink)]/30 text-[var(--color-ink)]'
                  : 'bg-[var(--color-surface)] border-[var(--color-line)] text-[var(--color-ink)] hover:border-[#b8b5ad]'
              }`}
            >
              {isChecked ? (
                <CheckSquare className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-green-ink)]" />
              ) : (
                <Square className="w-4 h-4 mt-0.5 shrink-0 text-[var(--color-ink-soft)]" />
              )}
              <div className="space-y-1">
                <div className="text-xs font-medium text-[var(--color-ink-soft)]">
                  {item.category}
                </div>
                <p className="text-sm leading-relaxed">{item.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">
        Limits and rules differ by journal. Check the author guidelines of your{' '}
        <Link to="/conferences-and-journals" className="text-[var(--color-blue)] hover:underline font-medium">
          target journal
        </Link>
        .
      </p>
    </section>
  );
}
