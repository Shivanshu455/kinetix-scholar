import { parseAuthors, lastNameAscii } from './authors.js';
import {
  normalizeDoi,
  normalizeTitle,
  getFieldValue,
  hasBalancedBraces,
  protectTitleAcronyms,
  buildCitationKey
} from './cleanHelpers.js';

const DEFAULT_OPTIONS = {
  removeDuplicates: true,
  removeEmptyFields: true,
  protectAcronyms: true,
  renameKeys: false,
  sortEntries: false,
  bracesForQuotes: false
};

function getDedupeSignature(entry) {
  const doi = normalizeDoi(getFieldValue(entry, 'doi'));
  const normTitle = normalizeTitle(getFieldValue(entry, 'title'));
  const year = getFieldValue(entry, 'year').trim();
  const firstAuthor = parseAuthors(getFieldValue(entry, 'author'))[0];
  const authorLast = firstAuthor ? lastNameAscii(firstAuthor.last) : '';
  const contentHash = [
    entry.entryType,
    ...entry.fields
      .filter((f) => f.value.trim() !== '')
      .map((f) => `${f.name}=${f.value.trim()}`)
      .sort()
  ].join('|');
  return { doi, normTitle, year, authorLast, contentHash };
}

function classifyDuplicate(sigA, sigB, sameKey) {
  if (sigA.doi && sigB.doi && sigA.doi === sigB.doi) return 'doi';
  if (
    (!sigA.doi || !sigB.doi) &&
    sigA.normTitle &&
    sigA.year &&
    sigA.authorLast &&
    sigA.normTitle === sigB.normTitle &&
    sigA.year === sigB.year &&
    sigA.authorLast === sigB.authorLast
  ) {
    return 'title-year-author';
  }
  if (sameKey && sigA.contentHash === sigB.contentHash) return 'same-content';
  return null;
}

function nonEmptyCount(entry) {
  return entry.fields.filter((f) => f.value.trim() !== '').length;
}

function cleanEntryFields(entry, opts, report) {
  let fields = entry.fields.map((f) => ({ ...f }));
  if (opts.removeEmptyFields) {
    const kept = fields.filter((f) => f.value.trim() !== '');
    report.emptyFieldsRemoved += fields.length - kept.length;
    fields = kept;
  }
  if (opts.protectAcronyms) {
    fields = fields.map((f) => {
      if (f.name !== 'title' && f.name !== 'booktitle') return f;
      const nextVal = protectTitleAcronyms(f.value);
      if (nextVal !== f.value) report.fieldsProtected += 1;
      return { ...f, value: nextVal };
    });
  }
  if (opts.bracesForQuotes) {
    fields = fields.map((f) =>
      f.delimiter === 'quote' && hasBalancedBraces(f.value) ? { ...f, delimiter: 'brace' } : f
    );
  }
  return { ...entry, fields };
}

export function clean(items, options = {}) {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const report = {
    entriesIn: 0,
    entriesOut: 0,
    duplicatesRemoved: [],
    emptyFieldsRemoved: 0,
    fieldsProtected: 0,
    keyMap: [],
    warnings: []
  };

  let working = items.map((item) => {
    if (item.type !== 'entry') return { ...item };
    report.entriesIn += 1;
    return cleanEntryFields(item, opts, report);
  });

  const duplicateToKept = [];
  const replacedBy = new Map();

  if (opts.removeDuplicates) {
    const keptEntries = [];
    const keptSigs = [];

    for (const item of working) {
      if (item.type !== 'entry') continue;
      const sig = getDedupeSignature(item);
      let dupIndex = -1;
      let dupReason = null;

      for (let k = 0; k < keptEntries.length; k += 1) {
        const sameKey = keptEntries[k].key === item.key;
        const reason = classifyDuplicate(keptSigs[k], sig, sameKey);
        if (reason) {
          dupIndex = k;
          dupReason = reason;
          break;
        }
        if (sameKey) {
          report.warnings.push({ line: item.line, message: 'same key used for different entries' });
        }
      }

      if (dupIndex === -1) {
        keptEntries.push(item);
        keptSigs.push(sig);
      } else {
        const existing = keptEntries[dupIndex];
        if (nonEmptyCount(item) > nonEmptyCount(existing)) {
          report.duplicatesRemoved.push({ removedKey: existing.key, keptKey: item.key, reason: dupReason });
          replacedBy.set(existing, item);
          duplicateToKept.push({ removedKey: existing.key, keptRef: item });
          keptEntries[dupIndex] = item;
          keptSigs[dupIndex] = sig;
        } else {
          report.duplicatesRemoved.push({ removedKey: item.key, keptKey: existing.key, reason: dupReason });
          duplicateToKept.push({ removedKey: item.key, keptRef: existing });
        }
      }
    }

    const survivingSet = new Set(keptEntries);
    working = working.filter((item) => item.type !== 'entry' || survivingSet.has(item));
  }

  if (opts.renameKeys) {
    const usedKeys = new Set();
    const renamedFromEntry = new Map();
    const suffixes = 'abcdefghijklmnopqrstuvwxyz';

    working = working.map((item) => {
      if (item.type !== 'entry') return item;
      const base = buildCitationKey(item);
      let candidate = base;
      if (usedKeys.has(candidate)) {
        let idx = 0;
        while (usedKeys.has(`${base}${suffixes[idx] || idx}`)) idx += 1;
        candidate = `${base}${suffixes[idx] || idx}`;
      }
      usedKeys.add(candidate);
      const oldKey = item.key;
      const updated = { ...item, key: candidate };
      renamedFromEntry.set(item, candidate);
      report.keyMap.push({ oldKey, newKey: candidate });
      return updated;
    });

    for (const { removedKey, keptRef } of duplicateToKept) {
      let target = keptRef;
      while (replacedBy.has(target)) target = replacedBy.get(target);
      const targetNewKey = renamedFromEntry.get(target) || target.key;
      report.keyMap.push({ oldKey: removedKey, newKey: targetNewKey });
    }
  }

  if (opts.sortEntries) {
    const topMeta = working.filter((i) => i.type === 'string' || i.type === 'preamble');
    const entries = working
      .filter((i) => i.type === 'entry')
      .sort((a, b) => a.key.toLowerCase().localeCompare(b.key.toLowerCase()));
    const other = working.filter(
      (i) => i.type !== 'string' && i.type !== 'preamble' && i.type !== 'entry' && !(i.type === 'text' && i.raw.trim() === '')
    );
    working = [...topMeta, ...entries, ...other];
  }

  report.entriesOut = working.filter((i) => i.type === 'entry').length;
  return { items: working, report };
}
