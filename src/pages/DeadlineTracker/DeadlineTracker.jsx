import React, { useState, useMemo } from 'react';
import PageHeader from '../../components/ui/PageHeader.jsx';
import { useDeadlines } from '../../hooks/useDeadlines.js';
import { getLocalDaysLeft } from '../../utils/deadlineDates.js';
import { downloadSingleDeadlineIcs } from '../../utils/deadlineIcs.js';
import DeadlineForm from './DeadlineForm.jsx';
import DeadlineRow from './DeadlineRow.jsx';
import DeadlineBackupBar from './DeadlineBackupBar.jsx';
import PastDeadlinesSection from './PastDeadlinesSection.jsx';

export default function DeadlineTracker() {
  const {
    deadlines,
    storageBlocked,
    atLimit,
    addDeadline,
    updateDeadline,
    removeDeadline,
    clearPastDeadlines,
    restoreFromBackup
  } = useDeadlines();

  const [editingEntry, setEditingEntry] = useState(null);

  const { upcoming, past } = useMemo(() => {
    const up = [];
    const old = [];
    for (const item of deadlines) {
      const daysLeft = getLocalDaysLeft(item.date);
      if (daysLeft === null) continue;
      if (daysLeft >= 0) up.push({ item, daysLeft });
      else old.push({ item, daysLeft });
    }
    up.sort((a, b) => a.item.date.localeCompare(b.item.date));
    old.sort((a, b) => b.item.date.localeCompare(a.item.date));
    return { upcoming: up, past: old };
  }, [deadlines]);

  const handleSaveEdit = (id, cleaned) => {
    updateDeadline(id, cleaned);
    setEditingEntry(null);
  };

  const handleRemove = (id) => {
    if (editingEntry && editingEntry.id === id) setEditingEntry(null);
    removeDeadline(id);
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageHeader
        title="Deadline tracker"
        description="Add the dates you want to remember. They are saved only in this browser and are never uploaded. Always confirm dates on the official website."
        tint="green"
      />

      <main className="flex-1 max-w-[1100px] w-full mx-auto px-5 py-8 space-y-8">
        {storageBlocked && (
          <p className="text-xs text-[var(--color-amber-ink)] bg-[var(--color-amber-tint)] px-3.5 py-2.5 rounded-[6px]">
            Your browser is blocking storage, so deadlines will be lost when you close this page.
          </p>
        )}

        <DeadlineForm
          editingEntry={editingEntry}
          atLimit={atLimit}
          onAdd={addDeadline}
          onSaveEdit={handleSaveEdit}
          onCancelEdit={() => setEditingEntry(null)}
        />

        <section className="space-y-3">
          <h2 className="font-serif text-xl font-bold text-[var(--color-ink)]">
            Upcoming deadlines
          </h2>

          {deadlines.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-soft)]">
              No deadlines yet. Add one above, or use "Track this deadline" on the Publish page.
            </p>
          ) : upcoming.length === 0 ? (
            <p className="text-sm text-[var(--color-ink-soft)]">No upcoming deadlines.</p>
          ) : (
            <ul className="space-y-3">
              {upcoming.map(({ item, daysLeft }) => (
                <DeadlineRow
                  key={item.id}
                  entry={item}
                  daysLeft={daysLeft}
                  onEdit={setEditingEntry}
                  onRemove={handleRemove}
                  onDownloadIcs={downloadSingleDeadlineIcs}
                />
              ))}
            </ul>
          )}
        </section>

        <DeadlineBackupBar
          deadlines={deadlines}
          upcomingDeadlines={upcoming.map((u) => u.item)}
          onRestoreBackup={restoreFromBackup}
        />

        <PastDeadlinesSection
          past={past}
          onEdit={setEditingEntry}
          onRemove={handleRemove}
          onClearPast={clearPastDeadlines}
        />
      </main>
    </div>
  );
}
