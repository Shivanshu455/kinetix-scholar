export function buildLineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  return starts;
}

export function getLineNumber(lineStarts, index) {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lineStarts[mid] <= index) lo = mid + 1;
    else hi = mid - 1;
  }
  return hi + 1;
}

const LINE_ENTRY_RE = /[ \t]*@[a-zA-Z][a-zA-Z0-9_-]*\s*[{(]/y;

export function findEntryEnd(text, openPos, openDelim) {
  const len = text.length;
  let depth = 1;
  let braceDepth = 0;
  let inQuote = false;
  let recoveryPos = -1;

  for (let i = openPos + 1; i < len; i += 1) {
    const ch = text[i];
    if (ch === '\\') {
      i += 1;
      continue;
    }

    if (recoveryPos === -1 && ch === '\n') {
      LINE_ENTRY_RE.lastIndex = i + 1;
      if (LINE_ENTRY_RE.test(text)) {
        recoveryPos = i + 1;
      }
    }

    if (inQuote) {
      if (ch === '{') braceDepth += 1;
      else if (ch === '}' && braceDepth > 0) braceDepth -= 1;
      else if (ch === '"' && braceDepth === 0) inQuote = false;
      continue;
    }

    if (braceDepth > 0) {
      if (ch === '{') braceDepth += 1;
      else if (ch === '}') braceDepth -= 1;
      continue;
    }

    if (ch === '"') {
      inQuote = true;
    } else if (openDelim === '{') {
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) return { endPos: i, recoveryPos };
      }
    } else {
      if (ch === '{') braceDepth += 1;
      else if (ch === '(') depth += 1;
      else if (ch === ')') {
        depth -= 1;
        if (depth === 0) return { endPos: i, recoveryPos };
      }
    }
  }

  return { endPos: -1, recoveryPos };
}

function readBalancedBraces(body, start) {
  let depth = 1;
  for (let i = start + 1; i < body.length; i += 1) {
    const ch = body[i];
    if (ch === '\\') {
      i += 1;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function readQuotedValue(body, start) {
  let braceDepth = 0;
  for (let i = start + 1; i < body.length; i += 1) {
    const ch = body[i];
    if (ch === '\\') {
      i += 1;
      continue;
    }
    if (ch === '{') braceDepth += 1;
    else if (ch === '}' && braceDepth > 0) braceDepth -= 1;
    else if (ch === '"' && braceDepth === 0) return i;
  }
  return -1;
}

function readSingleToken(body, pos) {
  const ch = body[pos];
  if (ch === '{') {
    const end = readBalancedBraces(body, pos);
    return end === -1 ? null : { endPos: end + 1, inner: body.slice(pos + 1, end), delimiter: 'brace' };
  }
  if (ch === '"') {
    const end = readQuotedValue(body, pos);
    return end === -1 ? null : { endPos: end + 1, inner: body.slice(pos + 1, end), delimiter: 'quote' };
  }
  const slice = body.slice(pos);
  const match = slice.match(/^([^\s,=#{}"]+)/);
  if (!match) return null;
  return { endPos: pos + match[1].length, inner: match[1], delimiter: 'bare' };
}

export function parseFieldsBody(body) {
  const firstComma = body.indexOf(',');
  if (firstComma === -1) return { error: 'Missing comma after citation key' };

  const key = body.slice(0, firstComma).trim();
  if (!key || /\s/.test(key) || /[{}"=]/.test(key)) {
    return { error: 'Missing or invalid citation key' };
  }

  const fields = [];
  let i = firstComma + 1;

  while (i < body.length) {
    while (i < body.length && (/\s/.test(body[i]) || body[i] === ',')) i += 1;
    if (i >= body.length) break;

    const nameMatch = body.slice(i).match(/^([a-zA-Z0-9_:-]+)/);
    if (!nameMatch) return { error: 'Unexpected token in entry fields' };
    const name = nameMatch[1].toLowerCase();
    i += nameMatch[1].length;

    while (i < body.length && /\s/.test(body[i])) i += 1;
    if (body[i] !== '=') return { error: `Expected '=' after field "${name}"` };
    i += 1;

    while (i < body.length && /\s/.test(body[i])) i += 1;
    if (i >= body.length) return { error: `Missing value for field "${name}"` };

    const first = readSingleToken(body, i);
    if (!first) return { error: `Malformed value for field "${name}"` };

    const valueStart = i;
    let cursor = first.endPos;
    let isConcat = false;

    while (cursor < body.length) {
      let ws = cursor;
      while (ws < body.length && /\s/.test(body[ws])) ws += 1;
      if (body[ws] !== '#') break;
      isConcat = true;
      let nextPos = ws + 1;
      while (nextPos < body.length && /\s/.test(body[nextPos])) nextPos += 1;
      const nextPart = readSingleToken(body, nextPos);
      if (!nextPart) return { error: `Malformed concatenation for field "${name}"` };
      cursor = nextPart.endPos;
    }

    const field = isConcat
      ? { name, value: body.slice(valueStart, cursor).trim(), delimiter: 'bare' }
      : { name, value: first.inner, delimiter: first.delimiter };

    fields.push(field);
    i = cursor;
  }

  return { key, fields };
}
