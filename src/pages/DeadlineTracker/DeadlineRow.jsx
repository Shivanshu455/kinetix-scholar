import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { formatDeadlineDate, formatDaysLeftLabel } from '../../utils/deadlineDates.js';

function getChipStyle(diffDays) {
  if (diffDays < 0) {
    return 'bg-[var(--color-page)] text-[var(--color-ink-soft)] border border-[var(--color-line)]';
  }
  if (diffDays >= 30) {
    return 'bg-[var(--color-green-tint)] text-[var(--color-green-ink)]';
  }
  if (diffDays >= 8) {
    return 'bg-[var(--color-amber-tint)] text-[var(--color-amber-ink)]';
  }
  return 'bg-[var(--color-coral-tint)] text-[var(--color-coral-ink)]';
}

export default function DeadlineRow({
  entry,
  daysLeft,
  isPast = false,
  onEdit,
  onRemove,
  onDownloadIcs
}) {
  const [confirmingRemove, setConfirmingRemove] = useState(false);

  const formattedDate = formatDeadlineDate(entry.date);
  const daysLabel = formatDaysLeftLabel(daysLeft);
  const chipClass = getChipStyle(daysLeft);

  return (
    <li
      className={`p-4 rounded-[6px] border border-[var(--color-line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isPast ? 'bg-[var(--color-page)] text-[var(--color-ink-soft)]' : 'bg-[var(--color-surface)]'
      }`}
    >
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          {entry.link ? (
            <a
              href={entry.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 font-serif text-base font-bold hover:underline break-words ${
                isPast ? 'text-[var(--color-ink-soft)]' : 'text-[var(--color-blue)]'
              }`}
            >
              <span>{entry.name}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          ) : (
            <span
              className={`font-serif text-base font-bold break-words ${
                isPast ? 'text-[var(--color-ink-soft)]' : 'text-[var(--color-ink)]'
              }`}
            >
              {entry.name}
            </span>
          )}

          <span className={`px-2 py-0.5 rounded-[4px] text-xs font-medium shrink-0 ${chipClass}`}>
            {daysLabel}
          </span>
        </div>

        <div className="text-xs text-[var(--color-ink-soft)]">{formattedDate}</div>

        {entry.note && (
          <p className="text-xs text-[var(--color-ink-soft)] break-words leading-relaxed">
            {entry.note}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {!confirmingRemove ? (
          <>
            <button
              type="button"
              onClick={() => onEdit(entry)}
              className="min-h-[44px] px-3 py-1.5 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink)] hover:border-[#b8b5ad] cursor-pointer"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirmingRemove(true)}
              className="min-h-[44px] px-3 py-1.5 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink)] hover:border-[#b8b5ad] cursor-pointer"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={() => onDownloadIcs(entry)}
              className="min-h-[44px] px-3 py-1.5 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-blue)] hover:border-[var(--color-blue)] cursor-pointer"
            >
              Add to calendar
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[var(--color-ink)]">Remove?</span>
            <button
              type="button"
              onClick={() => onRemove(entry.id)}
              className="min-h-[44px] px-3 py-1.5 rounded-[6px] text-xs font-medium bg-[var(--color-coral-tint)] text-[var(--color-coral-ink)] hover:opacity-90 cursor-pointer"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setConfirmingRemove(false)}
              className="min-h-[44px] px-3 py-1.5 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink)] cursor-pointer"
            >
              No
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
