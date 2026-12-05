const EMPTY_COUNTS = { words: 0, charsWithSpaces: 0, charsNoSpaces: 0, sentences: 0, paragraphs: 0 };
const CITATION_BRACKET_RE = /\[[0-9,\s\-\u2013;]*\d[0-9,\s\-\u2013;]*\](?:\s*[-\u2013]\s*\[[0-9,\s\-\u2013;]*\d[0-9,\s\-\u2013;]*\])*/g;
const ABBREV_RE = /(?:^|[\s(\["'])(?:e\.g|i\.e|et\s+al|fig|eq|vs|dr|mr|mrs|prof|no)$/i;
const SENTENCE_END_RE = /[.!?\u0964](?=\s|$)/g;
const LETTER_OR_DIGIT_RE = /[\p{L}\p{N}]/u;
const WS_CHAR_RE = /\s/;
const BLANK_LINE_SPLIT_RE = /\n(?:[^\S\n]*\n)+/;

function countSentences(norm) {
  let count = 0;
  let start = 0;
  SENTENCE_END_RE.lastIndex = 0;
  let match;
  while ((match = SENTENCE_END_RE.exec(norm)) !== null) {
    const idx = match.index;
    if (match[0] === '.') {
      const lookback = norm.slice(Math.max(0, idx - 15), idx);
      if (ABBREV_RE.test(lookback)) continue;
    }
    const piece = norm.slice(start, idx);
    if (LETTER_OR_DIGIT_RE.test(piece)) count++;
    start = idx + 1;
  }
  const tail = norm.slice(start);
  if (LETTER_OR_DIGIT_RE.test(tail)) count++;
  return count;
}

export function countText(text, options = {}) {
  if (typeof text !== 'string') return { ...EMPTY_COUNTS };
  const norm = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (norm.trim() === '') return { ...EMPTY_COUNTS };

  const ignoreSymbolOnly = Boolean(options?.ignoreSymbolOnly);
  const ignoreBracketCitations = Boolean(options?.ignoreBracketCitations);

  let charsWithSpaces = 0;
  let charsNoSpaces = 0;
  for (const ch of norm) {
    if (ch !== '\n' && ch !== '\u2028' && ch !== '\u2029') charsWithSpaces++;
    if (!WS_CHAR_RE.test(ch)) charsNoSpaces++;
  }

  const wordInput = ignoreBracketCitations ? norm.replace(CITATION_BRACKET_RE, '') : norm;
  const trimmedWords = wordInput.trim();
  let words = 0;
  if (trimmedWords !== '') {
    const tokens = trimmedWords.split(/\s+/);
    if (!ignoreSymbolOnly) {
      words = tokens.length;
    } else {
      for (let i = 0; i < tokens.length; i++) {
        if (LETTER_OR_DIGIT_RE.test(tokens[i])) words++;
      }
    }
  }

  const sentences = countSentences(norm);

  const blocks = norm.split(BLANK_LINE_SPLIT_RE);
  let paragraphs = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].trim() !== '') paragraphs++;
  }

  return { words, charsWithSpaces, charsNoSpaces, sentences, paragraphs };
}

function wordUnit(n) {
  return n === 1 ? 'word' : 'words';
}

export function limitStatus(count, limit) {
  if (!limit || typeof limit !== 'object' || !Number.isFinite(count) || count < 0) {
    return { state: 'none', message: '' };
  }

  if (limit.mode === 'max') {
    const { max } = limit;
    if (!Number.isInteger(max) || max <= 0) return { state: 'none', message: '' };
    if (count > max) {
      const over = count - max;
      return { state: 'over', message: `${over} ${wordUnit(over)} over the limit` };
    }
    const left = max - count;
    const state = count * 10 >= max * 9 ? 'near' : 'under';
    return { state, message: `${left} ${wordUnit(left)} left` };
  }

  if (limit.mode === 'range') {
    const { min, max } = limit;
    if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < min) {
      return { state: 'none', message: '' };
    }
    if (count < min) {
      const needed = min - count;
      return { state: 'below', message: `${needed} more ${wordUnit(needed)} needed to reach the minimum` };
    }
    if (count <= max) {
      return { state: 'within', message: 'Within the range' };
    }
    const over = count - max;
    return { state: 'over', message: `${over} ${wordUnit(over)} over the limit` };
  }

  return { state: 'none', message: '' };
}
