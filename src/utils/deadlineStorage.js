import {
  MAX_DEADLINES,
  isValidStoredDeadline,
  validateDeadlineInput
} from './deadlineDates.js';

export const DEADLINES_STORAGE_KEY = 'kinetix_deadlines_v1';

export function createDeadlineId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `dl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const valid = [];
  for (const entry of rawList) {
    if (!isValidStoredDeadline(entry) || seen.has(entry.id)) continue;
    seen.add(entry.id);
    valid.push({ id: entry.id, ...validateDeadlineInput(entry).cleaned });
    if (valid.length >= MAX_DEADLINES) break;
  }
  return valid;
}

export function readFreshDeadlines() {
  try {
    localStorage.setItem('__kinetix_storage_probe__', '1');
    localStorage.removeItem('__kinetix_storage_probe__');
  } catch {
    return { items: null, blocked: true };
  }
  try {
    const raw = localStorage.getItem(DEADLINES_STORAGE_KEY);
    return raw
      ? { items: sanitizeList(JSON.parse(raw)), blocked: false }
      : { items: [], blocked: false };
  } catch {
    return { items: [], blocked: false };
  }
}

export function writeDeadlines(list) {
  try {
    localStorage.setItem(DEADLINES_STORAGE_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
