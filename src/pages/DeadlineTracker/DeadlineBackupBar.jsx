import React, { useState, useRef } from 'react';
import { triggerBlobDownload, downloadAllDeadlinesIcs } from '../../utils/deadlineIcs.js';

export default function DeadlineBackupBar({
  deadlines,
  upcomingDeadlines,
  onRestoreBackup
}) {
  const [restoreStatus, setRestoreStatus] = useState('');
  const [chosenFileName, setChosenFileName] = useState('');
  const fileInputRef = useRef(null);

  const handleBackupDownload = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      deadlines
    };
    triggerBlobDownload(
      JSON.stringify(payload, null, 2),
      'kinetix-deadlines-backup.json',
      'application/json;charset=utf-8'
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setChosenFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const res = onRestoreBackup(String(reader.result || ''));
      setRestoreStatus(
        res.ok ? `Added ${res.added}, skipped ${res.skipped}.` : res.error
      );
      e.target.value = '';
    };
    reader.onerror = () => {
      setRestoreStatus('Could not read the selected file.');
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <section className="space-y-3">
      <h2 className="font-serif text-xl font-bold text-[var(--color-ink)]">
        Calendar and backup
      </h2>

      <div className="bg-[var(--color-surface)] border border-[var(--color-line)] rounded-[6px] p-5 space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={upcomingDeadlines.length === 0}
              onClick={() => downloadAllDeadlinesIcs(upcomingDeadlines)}
              className="min-h-[44px] px-4 py-2 rounded-[6px] text-xs font-medium bg-[var(--color-blue)] hover:bg-[var(--color-blue-hover)] text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Download all as calendar file
            </button>

            <button
              type="button"
              disabled={deadlines.length === 0}
              onClick={handleBackupDownload}
              className="min-h-[44px] px-4 py-2 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink)] hover:border-[#b8b5ad] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Back up my deadlines
            </button>
          </div>

          <p className="text-xs text-[var(--color-ink-soft)] leading-relaxed">
            Open the downloaded file with your calendar app, or use your calendar's Import option.
          </p>
        </div>

        <div className="pt-3 border-t border-[var(--color-line)] space-y-2">
          <label
            htmlFor="restore-backup-input"
            className="block text-xs font-medium text-[var(--color-ink)]"
          >
            Restore from a backup
          </label>
          <input
            ref={fileInputRef}
            id="restore-backup-input"
            type="file"
            accept=".json,application/json"
            tabIndex={-1}
            onChange={handleFileChange}
            className="sr-only"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink)] hover:border-[#b8b5ad] focus-visible:outline-2 focus-visible:outline-[var(--color-blue)] cursor-pointer"
            >
              Choose backup file
            </button>
            <span className="text-xs text-[var(--color-ink-soft)] break-all">
              {chosenFileName || 'No file chosen'}
            </span>
          </div>
          {restoreStatus && (
            <p className="text-xs text-[var(--color-ink)]" aria-live="polite">
              {restoreStatus}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
