import React, { useState } from 'react';
import { getLocalDaysLeft } from '../../utils/deadlineDates.js';
import { downloadSingleDeadlineIcs } from '../../utils/deadlineIcs.js';
import DeadlineRow from './DeadlineRow.jsx';

export default function PastDeadlinesSection({
  past,
  onEdit,
  onRemove,
  onClearPast
}) {
  const [confirmClearPast, setConfirmClearPast] = useState(false);

  if (past.length === 0) return null;

  return (
    <section className="space-y-3 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-bold text-[var(--color-ink-soft)]">
          Past deadlines
        </h2>

        {!confirmClearPast ? (
          <button
            type="button"
            onClick={() => setConfirmClearPast(true)}
            className="min-h-[44px] px-3.5 py-2 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] hover:border-[#b8b5ad] cursor-pointer"
          >
            Clear past deadlines
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[var(--color-ink)]">
              Clear past deadlines?
            </span>
            <button
              type="button"
              onClick={() => {
                onClearPast((d) => {
                  const diff = getLocalDaysLeft(d);
                  return diff !== null && diff < 0;
                });
                setConfirmClearPast(false);
              }}
              className="min-h-[44px] px-3 py-1.5 rounded-[6px] text-xs font-medium bg-[var(--color-coral-tint)] text-[var(--color-coral-ink)] cursor-pointer"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearPast(false)}
              className="min-h-[44px] px-3 py-1.5 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink)] cursor-pointer"
            >
              No
            </button>
          </div>
        )}
      </div>

      <ul className="space-y-3">
        {past.map(({ item, daysLeft }) => (
          <DeadlineRow
            key={item.id}
            entry={item}
            daysLeft={daysLeft}
            isPast={true}
            onEdit={onEdit}
            onRemove={onRemove}
            onDownloadIcs={downloadSingleDeadlineIcs}
          />
        ))}
      </ul>
    </section>
  );
}
