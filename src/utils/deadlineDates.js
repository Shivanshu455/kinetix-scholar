const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const MAX_DEADLINES = 100;

export function parseRealDate(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const [y, m, d] = trimmed.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return { year: y, month: m, day: d, localDate: dt };
}

export function getLocalDaysLeft(dateStr) {
  const parsed = parseRealDate(dateStr);
  if (!parsed) return null;
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const targetUtc = Date.UTC(parsed.year, parsed.month - 1, parsed.day);
  return Math.round((targetUtc - todayUtc) / 86400000);
}

export function formatDeadlineDate(dateStr) {
  const parsed = parseRealDate(dateStr);
  if (!parsed) return '';
  return `${parsed.day} ${MONTHS[parsed.month - 1]} ${parsed.year}`;
}

export function formatDaysLeftLabel(diffDays) {
  if (diffDays === 0) return 'Closes today';
  if (diffDays === 1) return '1 day left';
  if (diffDays > 1) return `${diffDays} days left`;
  const past = Math.abs(diffDays);
  return past === 1 ? 'Passed 1 day ago' : `Passed ${past} days ago`;
}

export function getNextDayCompact(dateStr) {
  const parsed = parseRealDate(dateStr);
  if (!parsed) return '';
  const next = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day + 1));
  const y = String(next.getUTCFullYear()).padStart(4, '0');
  const m = String(next.getUTCMonth() + 1).padStart(2, '0');
  const d = String(next.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function validateDeadlineInput(raw) {
  const name = typeof raw?.name === 'string' ? raw.name.trim() : '';
  const date = typeof raw?.date === 'string' ? raw.date.trim() : '';
  const link = typeof raw?.link === 'string' ? raw.link.trim() : '';
  const note = typeof raw?.note === 'string' ? raw.note.trim() : '';

  const errors = {};
  if (!name) {
    errors.name = 'Enter a deadline name.';
  } else if (name.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  if (!date) {
    errors.date = 'Choose a date.';
  } else if (!parseRealDate(date)) {
    errors.date = 'Enter a valid calendar date in YYYY-MM-DD format.';
  }

  if (link) {
    if (!/^https?:\/\//i.test(link)) {
      errors.link = 'Link must start with http:// or https://.';
    } else {
      try {
        new URL(link);
      } catch {
        errors.link = 'Enter a valid web address.';
      }
    }
  }

  if (note.length > 120) {
    errors.note = 'Note must be 120 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    cleaned: { name, date, link, note }
  };
}

export function isValidDeadlineId(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id);
}

export function isValidStoredDeadline(item) {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  if (!isValidDeadlineId(item.id)) return false;
  if (typeof item.name !== 'string' || typeof item.date !== 'string') return false;
  if (item.link !== undefined && typeof item.link !== 'string') return false;
  if (item.note !== undefined && typeof item.note !== 'string') return false;
  return validateDeadlineInput(item).valid;
}
