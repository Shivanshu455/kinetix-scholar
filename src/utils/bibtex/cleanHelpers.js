import { parseAuthors, lastNameAscii } from './authors.js';

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'of', 'on', 'for', 'and', 'in', 'to', 'with', 'from', 'by', 'at', 'as', 'is'
]);

export function normalizeDoi(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
    .replace(/\/+$/, '');
}

export function normalizeTitle(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function getFieldValue(entry, fieldName) {
  const f = entry.fields.find((item) => item.name === fieldName);
  return f ? f.value : '';
}

export function hasBalancedBraces(str) {
  let depth = 0;
  for (let i = 0; i < str.length; i += 1) {
    if (str[i] === '\\') {
      i += 1;
      continue;
    }
    if (str[i] === '{') depth += 1;
    else if (str[i] === '}') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}

export function protectTitleAcronyms(value) {
  let out = '';
  let braceDepth = 0;
  let mathDelim = '';
  let i = 0;

  while (i < value.length) {
    const ch = value[i];

    if (braceDepth > 0) {
      if (ch === '\\' && i + 1 < value.length) {
        out += value.slice(i, i + 2);
        i += 2;
        continue;
      }
      if (ch === '{') braceDepth += 1;
      else if (ch === '}') braceDepth -= 1;
      out += ch;
      i += 1;
      continue;
    }

    if (mathDelim) {
      if (ch === '\\' && i + 1 < value.length) {
        out += value.slice(i, i + 2);
        i += 2;
        continue;
      }
      if (mathDelim === '$$' && value.startsWith('$$', i)) {
        out += '$$';
        mathDelim = '';
        i += 2;
        continue;
      }
      if (mathDelim === '$' && ch === '$') {
        out += '$';
        mathDelim = '';
        i += 1;
        continue;
      }
      out += ch;
      i += 1;
      continue;
    }

    if (ch === '\\') {
      const cmdMatch = value.slice(i).match(/^(\\[a-zA-Z]+\*?|\\.)/);
      const token = cmdMatch ? cmdMatch[1] : '\\';
      out += token;
      i += token.length;
      continue;
    }

    if (ch === '$') {
      if (value.startsWith('$$', i)) {
        mathDelim = '$$';
        out += '$$';
        i += 2;
      } else {
        mathDelim = '$';
        out += '$';
        i += 1;
      }
      continue;
    }

    if (ch === '{') {
      braceDepth = 1;
      out += '{';
      i += 1;
      continue;
    }

    if (/[A-Za-z0-9]/.test(ch)) {
      const wordMatch = value.slice(i).match(/^([A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)/);
      const word = wordMatch[1];
      const upperCount = (word.match(/[A-Z]/g) || []).length;
      out += upperCount >= 2 ? `{${word}}` : word;
      i += word.length;
      continue;
    }

    out += ch;
    i += 1;
  }

  return out;
}

export function buildCitationKey(entry) {
  const authorVal = getFieldValue(entry, 'author');
  const firstAuthor = parseAuthors(authorVal)[0];
  const lastPart = firstAuthor ? lastNameAscii(firstAuthor.last) : '';

  const yearRaw = getFieldValue(entry, 'year').trim();
  const yearMatch = yearRaw.match(/\d{4}/);
  const yearPart = yearMatch ? yearMatch[0] : lastNameAscii(yearRaw);

  const titleRaw = getFieldValue(entry, 'title')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, ' ');
  const words = (titleRaw.toLowerCase().match(/[a-z0-9]+/g) || []);
  const sigWord = words.find((w) => !STOP_WORDS.has(w)) || '';

  return `${lastPart}${yearPart}${sigWord}` || entry.key;
}
