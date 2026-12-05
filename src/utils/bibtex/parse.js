import { buildLineStarts, getLineNumber, findEntryEnd, parseFieldsBody } from './lexHelpers.js';

const NON_ENTRY_TYPES = new Set(['string', 'preamble', 'comment']);
const TYPE_HEADER_RE = /([a-zA-Z][a-zA-Z0-9_-]*)\s*([{(])/y;

export function parse(input) {
  if (typeof input !== 'string' || input.length === 0) {
    return { items: [], warnings: [] };
  }

  const normalized = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lineStarts = buildLineStarts(normalized);
  const items = [];
  const warnings = [];

  let pos = 0;
  let textStart = 0;

  const flushText = (endIdx) => {
    if (endIdx > textStart) {
      items.push({
        type: 'text',
        raw: normalized.slice(textStart, endIdx),
        line: getLineNumber(lineStarts, textStart)
      });
    }
  };

  while (pos < normalized.length) {
    const ch = normalized[pos];

    if (ch === '%' && (pos === 0 || normalized[pos - 1] === '\n')) {
      const nl = normalized.indexOf('\n', pos);
      pos = nl === -1 ? normalized.length : nl + 1;
      continue;
    }

    if (ch !== '@') {
      pos += 1;
      continue;
    }

    TYPE_HEADER_RE.lastIndex = pos + 1;
    const typeMatch = TYPE_HEADER_RE.exec(normalized);
    if (!typeMatch) {
      pos += 1;
      continue;
    }

    const entryType = typeMatch[1].toLowerCase();
    const openDelim = typeMatch[2];
    const openPos = pos + 1 + typeMatch[0].length - 1;
    const entryLine = getLineNumber(lineStarts, pos);
    const { endPos, recoveryPos } = findEntryEnd(normalized, openPos, openDelim);

    if (endPos === -1) {
      flushText(pos);
      const stopPos = recoveryPos !== -1 ? recoveryPos : normalized.length;
      items.push({ type: 'text', raw: normalized.slice(pos, stopPos), line: entryLine });
      warnings.push({ line: entryLine, message: `Unbalanced delimiters in @${entryType} entry` });
      pos = stopPos;
      textStart = stopPos;
      continue;
    }

    flushText(pos);
    const raw = normalized.slice(pos, endPos + 1);

    if (NON_ENTRY_TYPES.has(entryType)) {
      items.push({ type: entryType, raw, line: entryLine });
    } else {
      const body = normalized.slice(openPos + 1, endPos);
      const parsed = parseFieldsBody(body);
      if (parsed.error) {
        items.push({ type: 'text', raw, line: entryLine });
        warnings.push({ line: entryLine, message: `${parsed.error} in @${entryType}` });
      } else {
        items.push({
          type: 'entry',
          entryType,
          key: parsed.key,
          fields: parsed.fields,
          raw,
          line: entryLine
        });
      }
    }

    pos = endPos + 1;
    textStart = pos;
  }

  flushText(normalized.length);
  return { items, warnings };
}
