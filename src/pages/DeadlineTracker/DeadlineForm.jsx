import React, { useState, useEffect } from 'react';
import { validateDeadlineInput } from '../../utils/deadlineDates.js';

const EMPTY = { name: '', date: '', link: '', note: '' };

const FIELD_DEFS = [
  { key: 'name', id: 'dl-name', label: 'Name (required)', type: 'text', maxLength: 100, placeholder: 'e.g. Conference paper submission' },
  { key: 'date', id: 'dl-date', label: 'Date (required)', type: 'date' },
  { key: 'link', id: 'dl-link', label: 'Link (optional)', type: 'url', placeholder: 'https://...' },
  { key: 'note', id: 'dl-note', label: 'Note (optional)', type: 'text', maxLength: 120, placeholder: 'e.g. Abstract due first' }
];

export default function DeadlineForm({
  editingEntry,
  atLimit,
  onAdd,
  onSaveEdit,
  onCancelEdit
}) {
  const [fields, setFields] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    setFields(
      editingEntry
        ? {
            name: editingEntry.name || '',
            date: editingEntry.date || '',
            link: editingEntry.link || '',
            note: editingEntry.note || ''
          }
        : EMPTY
    );
    setErrors({});
  }, [editingEntry]);

  const handleChange = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!editingEntry && atLimit) return;

    const result = validateDeadlineInput(fields);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    if (editingEntry) {
      onSaveEdit(editingEntry.id, result.cleaned);
      setFields(EMPTY);
      setErrors({});
      setAnnouncement('Changes saved');
    } else {
      const res = onAdd(result.cleaned);
      if (res && res.ok) {
        setFields(EMPTY);
        setErrors({});
        setAnnouncement('Deadline added');
      }
    }
  };

  const disabledAdd = !editingEntry && atLimit;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-[var(--color-surface)] border border-[var(--color-line)] rounded-[6px] p-5 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELD_DEFS.map((f) => (
          <div key={f.key}>
            <label htmlFor={f.id} className="block text-xs font-medium text-[var(--color-ink)] mb-1">
              {f.label}
            </label>
            <input
              id={f.id}
              type={f.type}
              maxLength={f.maxLength}
              value={fields[f.key]}
              onChange={(e) => handleChange(f.key, e.target.value)}
              placeholder={f.placeholder}
              className="w-full min-h-[44px] px-3 py-2 rounded-[6px] text-sm border border-[var(--color-line)] bg-white text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-blue)]"
            />
            {errors[f.key] && <p className="text-xs text-[var(--color-coral-ink)] mt-1">{errors[f.key]}</p>}
          </div>
        ))}
      </div>

      {disabledAdd && (
        <p className="text-xs text-[var(--color-amber-ink)]">
          You have reached the limit of 100 deadlines.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={disabledAdd}
          className="min-h-[44px] px-4 py-2 rounded-[6px] text-xs font-medium bg-[var(--color-blue)] hover:bg-[var(--color-blue-hover)] text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {editingEntry ? 'Save changes' : 'Add deadline'}
        </button>

        {editingEntry && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="min-h-[44px] px-4 py-2 rounded-[6px] text-xs font-medium border border-[var(--color-line)] bg-white text-[var(--color-ink)] hover:border-[#b8b5ad] cursor-pointer"
          >
            Cancel
          </button>
        )}

        <span className="sr-only" aria-live="polite">
          {announcement}
        </span>
      </div>
    </form>
  );
}
