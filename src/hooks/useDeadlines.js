import { useState, useEffect, useCallback, useRef } from 'react';
import {
  MAX_DEADLINES,
  isValidDeadlineId,
  isValidStoredDeadline,
  validateDeadlineInput
} from '../utils/deadlineDates.js';
import {
  DEADLINES_STORAGE_KEY,
  createDeadlineId,
  readFreshDeadlines,
  writeDeadlines
} from '../utils/deadlineStorage.js';

export function useDeadlines() {
  const [initial] = useState(readFreshDeadlines);
  const [deadlines, setDeadlines] = useState(initial.items || []);
  const [storageBlocked, setStorageBlocked] = useState(initial.blocked);
  const deadlinesRef = useRef(deadlines);
  deadlinesRef.current = deadlines;

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== DEADLINES_STORAGE_KEY) return;
      const fresh = readFreshDeadlines();
      if (!fresh.blocked && fresh.items) setDeadlines(fresh.items);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const syncState = useCallback((next, blocked) => {
    setStorageBlocked(blocked);
    deadlinesRef.current = next;
    setDeadlines(next);
  }, []);

  const commitMutation = useCallback((transformFn) => {
    const fresh = readFreshDeadlines();
    const baseList = fresh.blocked ? deadlinesRef.current : fresh.items;
    const next = transformFn(baseList);
    const blocked = fresh.blocked || !writeDeadlines(next);
    syncState(next, blocked);
  }, [syncState]);

  const addDeadline = useCallback((rawInput, { customId, allowSessionFallback = true } = {}) => {
    const check = validateDeadlineInput(rawInput);
    if (!check.valid) return { ok: false, status: 'invalid' };
    if (customId !== undefined && !isValidDeadlineId(customId)) return { ok: false, status: 'invalid' };
    const id = customId !== undefined ? customId : createDeadlineId();

    const fresh = readFreshDeadlines();
    const baseList = fresh.blocked ? deadlinesRef.current : fresh.items;
    if (!fresh.blocked) setStorageBlocked(false);
    if (baseList.some((d) => d.id === id)) {
      if (!fresh.blocked) setDeadlines(baseList);
      return { ok: false, status: 'duplicate' };
    }
    if (baseList.length >= MAX_DEADLINES) {
      if (!fresh.blocked) setDeadlines(baseList);
      return { ok: false, status: 'limit' };
    }

    const next = [...baseList, { id, ...check.cleaned }];
    if (fresh.blocked || !writeDeadlines(next)) {
      setStorageBlocked(true);
      if (!allowSessionFallback) return { ok: false, status: 'blocked' };
      syncState(next, true);
      return { ok: true, status: 'added', id };
    }
    syncState(next, false);
    return { ok: true, status: 'added', id };
  }, [syncState]);

  const updateDeadline = useCallback((id, rawInput) => {
    const check = validateDeadlineInput(rawInput);
    if (!check.valid || !isValidDeadlineId(id)) return false;
    commitMutation((list) => list.map((item) => (item.id === id ? { id: item.id, ...check.cleaned } : item)));
    return true;
  }, [commitMutation]);

  const removeDeadline = useCallback((id) => {
    commitMutation((list) => list.filter((item) => item.id !== id));
  }, [commitMutation]);

  const clearPastDeadlines = useCallback((isPastFn) => {
    commitMutation((list) => list.filter((item) => !isPastFn(item.date)));
  }, [commitMutation]);

  const restoreFromBackup = useCallback((jsonText) => {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return { ok: false, error: 'Could not read that file as JSON.' };
    }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.deadlines)) {
      return { ok: false, error: 'Backup file does not contain a deadlines list.' };
    }

    let summary = { ok: true, added: 0, skipped: 0 };
    commitMutation((baseList) => {
      const existingIds = new Set(baseList.map((d) => d.id));
      const toAdd = [];
      let skipped = 0;
      for (const candidate of parsed.deadlines) {
        if (!isValidStoredDeadline(candidate) || existingIds.has(candidate.id) || baseList.length + toAdd.length >= MAX_DEADLINES) {
          skipped += 1;
          continue;
        }
        existingIds.add(candidate.id);
        toAdd.push({ id: candidate.id, ...validateDeadlineInput(candidate).cleaned });
      }
      summary = { ok: true, added: toAdd.length, skipped };
      return [...baseList, ...toAdd].slice(0, MAX_DEADLINES);
    });
    return summary;
  }, [commitMutation]);

  return {
    deadlines,
    storageBlocked,
    atLimit: deadlines.length >= MAX_DEADLINES,
    addDeadline,
    updateDeadline,
    removeDeadline,
    clearPastDeadlines,
    restoreFromBackup
  };
}
